// Mutant Lab mint desk: SeaDrop allowlist minting for GTD (stage 1) and
// Community Partner (stage 2). Reads proofs from data/proofs.json and calls
// SeaDrop.mintAllowList on Robinhood Chain (4663) from a connected wallet.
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

  fetch("data/proofs.json", { cache: "no-store" })
    .then(function (r) { return r.json(); })
    .then(function (j) { proofs = j; })
    .catch(function () { setStatus("Mint data failed to load. Reload this page."); });

  function stageName(s) { return s === 1 ? "GTD" : "Community Partner"; }

  function refreshStage() {
    if (!account || !proofs) return;
    entry = proofs.entries[account.toLowerCase()] || null;
    if (!entry) {
      stageBox.style.display = "none";
      setStatus("No GTD or Community Partner spot found for this wallet. Check standing on Guest List page, or wait for Public at 15:00 UTC.");
      return;
    }
    var now = Math.floor(Date.now() / 1000);
    stageEl.textContent = "Stage: " + stageName(entry.s) + " · Free + gas · Max " + entry.m + " per wallet · Wallet " + account.slice(0, 6) + "…" + account.slice(-4);
    qtyEl.max = String(entry.m);
    if (Number(qtyEl.value) > entry.m) qtyEl.value = String(entry.m);
    stageBox.style.display = "";
    if (now < proofs.start) {
      goBtn.disabled = true;
      setStatus("Connected. Your stage opens at 12:00 UTC. Keep this page open.");
    } else if (now > proofs.end) {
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
      var abi = ["function mintAllowList(address nftContract, address feeRecipient, address minterIfNotPayer, uint256 quantity, tuple(uint256 mintPrice, uint256 maxTotalMintableByWallet, uint256 startTime, uint256 endTime, uint256 dropStageIndex, uint256 maxTokenSupplyForStage, uint256 feeBps, bool restrictFeeRecipients) mintParams, bytes32[] proof) payable"];
      var seadrop = new ethers.Contract(SEADROP, abi, signer);
      var params = {
        mintPrice: 0n,
        maxTotalMintableByWallet: BigInt(entry.m),
        startTime: BigInt(proofs.start),
        endTime: BigInt(proofs.end),
        dropStageIndex: BigInt(entry.s),
        maxTokenSupplyForStage: BigInt(entry.cap),
        feeBps: 0n,
        restrictFeeRecipients: false
      };
      return seadrop.mintAllowList(TOKEN, ethers.ZeroAddress, ethers.ZeroAddress, BigInt(qty), params, entry.p, { value: 0n });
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
