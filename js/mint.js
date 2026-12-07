// Mutant Lab mint desk: SeaDrop allowlist minting for GTD (stage 1),
// Community Partner (stage 2) and WL FCFS (stages 3-5). Reads proofs from
// per-address shards under data/desk/ and calls SeaDrop.mintAllowList on
// Robinhood Chain (4663) from a connected wallet.
(function () {
  var SEADROP = "0x00005EA00Ac477B1030CE78506496e8C2dE24bf5";
  var TOKEN = "0xAd43eE2DEc73B1692370C4c2EB1F5D4f8e91e4fe";
  var CHAIN_ID = "0x1237"; // 4663
  var RPC = "https://rpc.mainnet.chain.robinhood.com";
  var COLLECTION_URL = "https://opensea.io/collection/mutant-lab-326912939";
  var EXPLORER = "https://robinhoodchain.blockscout.com";

  var statusEl = document.getElementById("mintStatus");
  var connectBtn = document.getElementById("mintConnect");
  var stageBox = document.getElementById("mintStageBox");
  var stageEl = document.getElementById("mintStage");
  var qtyEl = document.getElementById("mintQty");
  var goBtn = document.getElementById("mintGo");
  var resultEl = document.getElementById("mintResult");
  if (!statusEl || !connectBtn) return;

  var proofs = null;
  var account = null;
  var entry = null;

  function setStatus(t) { statusEl.textContent = t; }
  function setResult(t, href) {
    resultEl.textContent = "";
    resultEl.appendChild(document.createTextNode(t));
    if (href) {
      resultEl.appendChild(document.createTextNode(" "));
      var a = document.createElement("a");
      a.href = href; a.target = "_blank"; a.rel = "noopener";
      a.textContent = "View transaction";
      resultEl.appendChild(a);
    }
  }

  var shardFor = null;
  function loadShard() {
    if (!account) return;
    var c = account.toLowerCase().charAt(2);
    if (shardFor === c && proofs) { refreshStage(); return; }
    shardFor = c;
    proofs = null;
    fetch("data/desk/desk-" + c + ".json", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (shardFor === c) { proofs = j; refreshStage(); } })
      .catch(function () { setStatus("Mint data failed to load. Reload this page."); });
  }

  function stageName(s) { return s === 1 ? "GTD" : s === 2 ? "Community Partner" : s === 9 ? "Public" : "WL FCFS"; }

  var PUBLIC = { price: 2200000000000000, max: 1, start: 1796655600, end: 1796742000 };

  function refreshStage() {
    if (!account) return;
    if (!proofs || shardFor !== account.toLowerCase().charAt(2)) { loadShard(); return; }
    entry = proofs.entries[account.toLowerCase()] || null;
    if (!entry) {
      var pnow = Math.floor(Date.now() / 1000);
      if (pnow >= PUBLIC.start && pnow <= PUBLIC.end) {
        entry = { pub: true, s: 9, m: PUBLIC.max, price: String(PUBLIC.price), start: PUBLIC.start, end: PUBLIC.end, cap: 3333, feeBps: 1000, restrict: true };
        stageEl.textContent = "Stage: Public · 0.0022 ETH + gas · Max 1 per wallet · Wallet " + account.slice(0, 6) + "…" + account.slice(-4);
        qtyEl.max = "1";
        qtyEl.value = "1";
        stageBox.style.display = "";
        goBtn.disabled = false;
        setStatus("Connected. Public mint is open now.");
        return;
      }
      stageBox.style.display = "none";
      setStatus("No GTD, Community Partner, or WL spot found for this wallet. Check standing on Guest List page, or wait for Public at 15:00 UTC.");
      return;
    }
    var now = Math.floor(Date.now() / 1000);
    var priceTxt = BigInt(entry.price) === 0n ? "Free + gas" : "0.0001 ETH + gas";
    stageEl.textContent = "Stage: " + stageName(entry.s) + " · " + priceTxt + " · Max " + entry.m + " per wallet · Wallet " + account.slice(0, 6) + "…" + account.slice(-4);
    qtyEl.max = String(entry.m);
    if (Number(qtyEl.value) > entry.m) qtyEl.value = String(entry.m);
    stageBox.style.display = "";
    if (now < entry.start) {
      goBtn.disabled = true;
      setStatus("Connected. Your stage is not open yet. Keep this page open.");
    } else if (now > entry.end) {
      goBtn.disabled = true;
      setStatus("Connected. Your stage window has closed.");
    } else {
      goBtn.disabled = false;
      setStatus("Connected. Your stage is open now.");
    }
  }

  function ensureChain() {
    return window.ethereum.request({ method: "eth_chainId" }).then(function (id) {
      if (id === CHAIN_ID) return true;
      return window.ethereum.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_ID }] })
        .then(function () { return true; })
        .catch(function (e) {
          if (e && e.code === 4902) {
            return window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [{ chainId: CHAIN_ID, chainName: "Robinhood Chain", nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 }, rpcUrls: [RPC], blockExplorerUrls: [EXPLORER] }]
            }).then(function () { return true; });
          }
          throw e;
        });
    });
  }

  connectBtn.addEventListener("click", function () {
    if (!window.ethereum) {
      setStatus("No wallet found in this browser. Open this page inside a wallet browser, such as MetaMask or Coinbase Wallet, then connect.");
      return;
    }
    setStatus("Connecting…");
    window.ethereum.request({ method: "eth_requestAccounts" })
      .then(function (accs) {
        account = accs && accs[0];
        if (!account) throw new Error("no account");
        return ensureChain();
      })
      .then(function () { refreshStage(); })
      .catch(function () { setStatus("Connection failed or network switch was rejected. Set network to Robinhood Chain and try again."); });
  });

  if (window.ethereum && window.ethereum.on) {
    window.ethereum.on("accountsChanged", function (accs) { account = accs && accs[0] ? accs[0] : null; if (account) refreshStage(); });
    window.ethereum.on("chainChanged", function () { if (account) refreshStage(); });
  }

  goBtn.addEventListener("click", function () {
    if (!entry || !account) return;
    var qty = Math.max(1, Math.min(entry.m, Number(qtyEl.value) || 1));
    goBtn.disabled = true;
    setResult("Preparing mint…");
    var provider = new ethers.BrowserProvider(window.ethereum);
    provider.getSigner().then(function (signer) {
      var abi = ["function mintAllowList(address nftContract, address feeRecipient, address minterIfNotPayer, uint256 quantity, tuple(uint256 mintPrice, uint256 maxTotalMintableByWallet, uint256 startTime, uint256 endTime, uint256 dropStageIndex, uint256 maxTokenSupplyForStage, uint256 feeBps, bool restrictFeeRecipients) mintParams, bytes32[] proof) payable", "function mintPublic(address nftContract, address feeRecipient, address minterIfNotPayer, uint256 quantity) payable"];
      var seadrop = new ethers.Contract(SEADROP, abi, signer);
      if (entry.pub) {
        return seadrop.mintPublic(TOKEN, "0x0000a26b00c1F0DF003000390027140000fAa719", ethers.ZeroAddress, BigInt(qty), { value: BigInt(entry.price) * BigInt(qty) });
      }
      var params = {
        mintPrice: BigInt(entry.price),
        maxTotalMintableByWallet: BigInt(entry.m),
        startTime: BigInt(entry.start),
        endTime: BigInt(entry.end),
        dropStageIndex: BigInt(entry.s),
        maxTokenSupplyForStage: BigInt(entry.cap),
        feeBps: BigInt(entry.feeBps),
        restrictFeeRecipients: entry.restrict
      };
      return seadrop.mintAllowList(TOKEN, "0x0000a26b00c1F0DF003000390027140000fAa719", ethers.ZeroAddress, BigInt(qty), params, entry.p, { value: BigInt(entry.price) * BigInt(qty) });
    }).then(function (tx) {
      setResult("Mint sent. Waiting for confirmation…", EXPLORER + "/tx/" + tx.hash);
      return tx.wait();
    }).then(function () {
      setResult("Mint confirmed. Your specimen is in your wallet and on OpenSea collection page now.");
      goBtn.disabled = false;
    }).catch(function (e) {
      var msg = "Mint failed. ";
      if (e && e.code === "ACTION_REJECTED") msg += "Signature was rejected in wallet.";
      else if (e && e.shortMessage) msg += e.shortMessage;
      else msg += "Check gas and stage window, then try again.";
      setResult(msg);
      goBtn.disabled = false;
    });
  });
})();
