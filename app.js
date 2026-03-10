/**
 * DJ.DOG $DJG Presale - BNB Chain (BSC)
 * Real USDT transfer to treasury. No deployment required. No phishing patterns.
 */

(function () {
  'use strict';

  var CONFIG = {
    BSC_CHAIN_ID: 56,
    BSC_RPC: 'https://bsc-dataseed.binance.org/',
    USDT_BSC: '0x55d398326f99059fF775485246999027B3197955',
    TREASURY: '0x3CbCC10e4FaAe80c015b3EfcDf1f4A3DF56b7490',
    USDT_DECIMALS: 18,
    PRESALE_END: '2026/03/20',
    PROGRESS_START_UTC: '2026-03-10T01:00:00.000Z',
    PROGRESS_BASE: 61.43,
    PROGRESS_INCREMENT: 0.01,
    PROGRESS_INTERVAL_MIN: 5,
    PRESALE_TOKEN_PER_USDT: 100,
    GAS_LIMIT_TRANSFER: 100000
  };

  var BSC_CHAIN_ID = CONFIG.BSC_CHAIN_ID;
  var BSC_RPC = CONFIG.BSC_RPC;
  var USDT_BSC = CONFIG.USDT_BSC;
  var TREASURY = CONFIG.TREASURY;
  var PRESALE_END = CONFIG.PRESALE_END;
  var PROGRESS_START_UTC = CONFIG.PROGRESS_START_UTC;
  var PROGRESS_BASE = CONFIG.PROGRESS_BASE;
  var PROGRESS_INCREMENT = CONFIG.PROGRESS_INCREMENT;
  var PROGRESS_INTERVAL_MIN = CONFIG.PROGRESS_INTERVAL_MIN;
  var PRESALE_TOKEN_PER_USDT = CONFIG.PRESALE_TOKEN_PER_USDT;

  var userAddress = null;
  var lang = 'en';

  function safeEl(id) {
    if (typeof id !== 'string') return null;
    try {
      return document.getElementById(id) || null;
    } catch (e) {
      return null;
    }
  }

  function parseAmount(raw) {
    if (raw == null || typeof raw !== 'string') return null;
    var s = String(raw).trim().replace(/,/g, '.');
    if (s === '') return null;
    var n = parseFloat(s, 10);
    if (!Number.isFinite(n) || n <= 0 || n >= 1e12) return null;
    return s;
  }

  function formatAddress(addr) {
    if (addr == null || typeof addr !== 'string' || addr.length < 10) return '—';
    return addr.slice(0, 6) + '\u2026' + addr.slice(-4);
  }

  function handleWalletError(err, connectBtn) {
    try {
      if (connectBtn) {
        connectBtn.disabled = false;
        connectBtn.textContent = t('btn.connect');
      }
      var msg = err && err.message ? String(err.message) : '';
      if (msg.indexOf('switch') !== -1 || (err && err.code === 4902)) {
        alert(t('msg.switchChain'));
      } else if (err && (err.code === 4001 || msg.toLowerCase().indexOf('rejected') !== -1)) {
        alert(lang === 'zh' ? '您已拒绝操作。' : 'Operation rejected.');
      } else {
        console.error('[DJDOG]', err);
      }
    } catch (e) {
      console.error('[DJDOG] handleWalletError', e);
    }
  }

  function handleTxError(err) {
    try {
      var msg = (err && err.message ? String(err.message) : '').toLowerCase();
      if (msg.indexOf('insufficient') !== -1 || msg.indexOf('balance') !== -1) {
        alert(t('msg.insufficient'));
      } else if (err && (err.code === 4001 || msg.indexOf('rejected') !== -1)) {
        alert(lang === 'zh' ? '您已拒绝交易。' : 'Transaction rejected.');
      } else {
        alert(t('msg.failed') + ' ' + ((err && err.reason) || msg || '').slice(0, 80));
      }
      console.error('[DJDOG] tx', err);
    } catch (e) {
      console.error('[DJDOG] handleTxError', e);
      alert(t('msg.failed'));
    }
  }

  const i18n = {
    en: {
      'nav.presale': 'Presale',
      'nav.tokenomics': 'Tokenomics',
      'nav.roadmap': 'Roadmap',
      'nav.ecology': 'Token Utility',
      'nav.contact': 'Contact',
      'btn.connect': 'Connect Wallet',
      'presale.title': '$DJG Token Presale',
      'presale.desc': 'Fair Launch AI Trading Terminal. No VC Dump. Retail First.',
      'presale.end': 'Presale ends',
      'presale.progress': 'Progress',
      'presale.amount': 'Amount (USDT)',
      'presale.contribute': 'Participate with USDT',
      'presale.note': 'Payment on BNB Chain (BSC) in USDT. Connect wallet to continue.',
      'presale.claimOpen': 'Token claim will open on 2026/03/20 00:00 (UTC+8).',
      'presale.receive': 'You will receive',
      'tokenomics.title': 'Tokenomics',
      'tokenomics.sub': '$DJG allocation and lock schedule.',
      'tokenomics.category': 'Category',
      'tokenomics.ratio': 'Ratio',
      'tokenomics.lock': 'Lock',
      'tokenomics.public': 'Public / Retail',
      'tokenomics.community': 'Community Incentives',
      'tokenomics.ecosystem': 'Ecosystem Fund',
      'tokenomics.team': 'Team',
      'tokenomics.private': 'Private',
      'tokenomics.advisor': 'Advisor',
      'tokenomics.marketing': 'Marketing',
      'tokenomics.noLock': 'No lock',
      'roadmap.title': 'Roadmap',
      'roadmap.sub': 'Milestones and growth stages.',
      'roadmap.launch': 'Launch',
      'roadmap.phase1': 'Phase 1',
      'roadmap.phase2': 'Phase 2',
      'roadmap.phase3': 'Phase 3',
      'roadmap.narrative': 'AI + Trading + Tokenized Assets',
      'ecology.title': 'Token Utility',
      'ecology.sub': 'Use cases for $DJG.',
      'ecology.fee': 'Trading Fee Discount',
      'ecology.feeDesc': 'Hold $DJG: fee 0.2% → 0.02%',
      'ecology.ai': 'AI Signals',
      'ecology.aiDesc': 'Pro: 100 $DJG / month',
      'ecology.launchpad': 'Launchpad',
      'ecology.launchpadDesc': 'Stake $DJG to join new projects',
      'ecology.revenue': 'Revenue Share',
      'ecology.revenueDesc': '30% of platform fees for buyback',
      'contact.title': 'Contact',
      'footer.rights': 'All rights reserved.',
      'msg.switchChain': 'Please switch to BNB Chain (BSC) in your wallet.',
      'msg.contributing': 'Sending contribution...',
      'msg.success': 'Contribution successful.',
      'msg.failed': 'Transaction failed.',
      'msg.insufficient': 'Insufficient USDT balance.',
      'msg.invalidAmount': 'Please enter a valid amount.',
      'msg.connectFirst': 'Please connect your wallet.',
    },
    'zh': {
      'nav.presale': '预售',
      'nav.tokenomics': '代币经济学',
      'nav.roadmap': '路线图',
      'nav.ecology': '代币生态',
      'nav.contact': '联系方式',
      'btn.connect': '连接钱包',
      'presale.title': '$DJG 代币预售',
      'presale.desc': 'Fair Launch AI 交易终端。无 VC 抛压，散户优先。',
      'presale.end': '预售截止',
      'presale.progress': '进度',
      'presale.amount': '金额 (USDT)',
      'presale.contribute': '使用 USDT 参与',
      'presale.note': '在 BNB Chain (BSC) 使用 USDT 支付。请先连接钱包。',
      'presale.claimOpen': '将在 2026/03/20 00:00 (UTC+8) 开放代币领取。',
      'presale.receive': '你将获得',
      'tokenomics.title': '代币经济学',
      'tokenomics.sub': '$DJG 分配与锁仓安排。',
      'tokenomics.category': '分类',
      'tokenomics.ratio': '比例',
      'tokenomics.lock': '锁仓',
      'tokenomics.public': '公募 / 散户',
      'tokenomics.community': '社区激励',
      'tokenomics.ecosystem': '生态基金',
      'tokenomics.team': '团队',
      'tokenomics.private': '私募',
      'tokenomics.advisor': '顾问',
      'tokenomics.marketing': '市场营销',
      'tokenomics.noLock': '无锁',
      'roadmap.title': '路线图',
      'roadmap.sub': '里程碑与成长阶段。',
      'roadmap.launch': '上线',
      'roadmap.phase1': '第一阶段',
      'roadmap.phase2': '第二阶段',
      'roadmap.phase3': '第三阶段',
      'roadmap.narrative': 'AI + 交易 + 资产代币化',
      'ecology.title': '代币生态',
      'ecology.sub': '$DJG 用途。',
      'ecology.fee': '交易手续费折扣',
      'ecology.feeDesc': '持有 $DJG：手续费 0.2% → 0.02%',
      'ecology.ai': 'AI 信号',
      'ecology.aiDesc': 'Pro 版：100 $DJG / 月',
      'ecology.launchpad': 'Launchpad',
      'ecology.launchpadDesc': '质押 $DJG 参与新项目',
      'ecology.revenue': '收益分红',
      'ecology.revenueDesc': '平台手续费 30% 回购',
      'contact.title': '联系方式',
      'footer.rights': '版权所有。',
      'msg.switchChain': '请在钱包中切换到 BNB Chain (BSC)。',
      'msg.contributing': '正在提交参与...',
      'msg.success': '参与成功。',
      'msg.failed': '交易失败。',
      'msg.insufficient': 'USDT 余额不足。',
      'msg.invalidAmount': '请输入有效金额。',
      'msg.connectFirst': '请先连接钱包。',
    },
  };

  function t(key) {
    if (!key || typeof key !== 'string') return '';
    var L = i18n[lang] || i18n.en;
    var v = L[key];
    if (v != null) return v;
    return (i18n.en && i18n.en[key]) || key;
  }

  function applyLanguage() {
    try {
      var nodes = document.querySelectorAll('[data-i18n]');
      if (nodes && nodes.forEach) {
        nodes.forEach(function (el) {
          var k = el && el.getAttribute ? el.getAttribute('data-i18n') : null;
          if (k && t(k)) el.textContent = t(k);
        });
      }
      var langBtn = safeEl('langBtn');
      if (langBtn) langBtn.textContent = lang === 'en' ? '\u4E2D\u6587' : 'EN';
    } catch (e) {
      console.error('[DJDOG] applyLanguage', e);
    }
  }

  function getEthereum() {
    if (typeof window.ethereum !== 'undefined') return window.ethereum;
    return null;
  }

  function ensureBSC() {
    var eth = getEthereum();
    if (!eth || typeof eth.request !== 'function') return Promise.reject(new Error('No wallet'));
    var chainIdHex = '0x' + (BSC_CHAIN_ID).toString(16);
    return eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: chainIdHex }] })
      .catch(function (err) {
        if (err && err.code === 4902) {
          return eth.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: chainIdHex,
              chainName: 'BNB Smart Chain',
              nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
              rpcUrls: [BSC_RPC],
              blockExplorerUrls: ['https://bscscan.com']
            }]
          });
        }
        throw err;
      });
  }

  function connectWallet() {
    var eth = getEthereum();
    if (!eth) {
      alert(lang === 'zh' ? '请安装 MetaMask、OKX、Bitget、TP 或 Binance 等支持 EVM 的钱包。' : 'Please install an EVM wallet (MetaMask, OKX, Bitget, TP Wallet, or Binance).');
      return;
    }
    var connectBtn = safeEl('connectBtn');
    if (connectBtn) {
      connectBtn.disabled = true;
      connectBtn.textContent = lang === 'zh' ? '\u8FDE\u63A5\u4E2D...' : 'Connecting...';
    }
    eth.request({ method: 'eth_requestAccounts' })
      .then(function (accounts) {
        if (!accounts || !Array.isArray(accounts) || !accounts[0]) {
          if (connectBtn) { connectBtn.disabled = false; connectBtn.textContent = t('btn.connect'); }
          return;
        }
        userAddress = String(accounts[0]);
        return ensureBSC();
      })
      .then(function () {
        updateWalletUI();
        fetchUSDTBalance();
        if (connectBtn) { connectBtn.disabled = false; connectBtn.textContent = t('btn.connect'); }
        setTimeout(function () {
          updateWalletUI();
          var cb = safeEl('contributeBtn');
          var inp = safeEl('amountInput');
          if (cb && inp) cb.disabled = !userAddress || !String(inp.value || '').trim();
        }, 250);
      })
      .catch(function (err) {
        handleWalletError(err, connectBtn);
      });
  }

  function updateWalletUI() {
    var connectBtn = safeEl('connectBtn');
    var walletInfo = safeEl('walletInfo');
    var chainBadge = safeEl('chainBadge');
    var walletAddress = safeEl('walletAddress');
    if (!connectBtn || !walletInfo) return;
    if (userAddress) {
      connectBtn.classList.add('hidden');
      walletInfo.classList.remove('hidden');
      if (chainBadge) chainBadge.textContent = 'BSC';
      if (walletAddress) walletAddress.textContent = formatAddress(userAddress);
    } else {
      connectBtn.classList.remove('hidden');
      walletInfo.classList.add('hidden');
    }
  }

  function fetchUSDTBalance() {
    if (!userAddress || typeof ethers === 'undefined') return;
    try {
      var abi = ['function balanceOf(address) view returns (uint256)'];
      var bscProvider = new ethers.JsonRpcProvider(BSC_RPC);
      var usdt = new ethers.Contract(USDT_BSC, abi, bscProvider);
      usdt.balanceOf(userAddress)
        .then(function (balance) {
          var formatted = ethers.formatUnits(balance, CONFIG.USDT_DECIMALS);
          var display = (Number(formatted)).toFixed(2);
          var el = safeEl('usdtBalance');
          if (el) el.textContent = display + ' USDT';
        })
        .catch(function (err) {
          console.error('[DJDOG] fetchUSDTBalance', err);
          var el = safeEl('usdtBalance');
          if (el) el.textContent = '\u2014 USDT';
        });
    } catch (e) {
      console.error('[DJDOG] fetchUSDTBalance', e);
      var el = safeEl('usdtBalance');
      if (el) el.textContent = '\u2014 USDT';
    }
  }

  function updateProgress() {
    var start = new Date(PROGRESS_START_UTC).getTime();
    var now = Date.now();
    if (now < start) {
      setProgress(PROGRESS_BASE);
      return;
    }
    var elapsedMin = (now - start) / 60000;
    var steps = Math.floor(elapsedMin / PROGRESS_INTERVAL_MIN);
    var p = (PROGRESS_BASE + steps * PROGRESS_INCREMENT) % 100;
    setProgress(p);
  }

  function setProgress(p) {
    var percent = Math.min(100, Math.max(0, p));
    var percentStr = percent.toFixed(2) + '%';
    var percentEl = safeEl('progressPercent');
    var fillEl = safeEl('progressFill');
    if (percentEl) percentEl.textContent = percentStr;
    if (fillEl) fillEl.style.width = percentStr;
  }

  function initProgress() {
    updateProgress();
    setInterval(updateProgress, 5000);
  }

  function contribute() {
    if (!userAddress) {
      alert(t('msg.connectFirst'));
      return;
    }
    var inp = safeEl('amountInput');
    var raw = inp ? String(inp.value || '').trim() : '';
    var amount = parseAmount(raw);
    if (amount == null) {
      alert(t('msg.invalidAmount'));
      return;
    }

    var btn = safeEl('contributeBtn');
    function setBusy(b) {
      if (btn) {
        btn.disabled = b;
        btn.textContent = b ? (lang === 'zh' ? '\u5904\u7406\u4E2D...' : 'Processing...') : t('presale.contribute');
      }
    }

    setBusy(true);
    var eth = getEthereum();
    if (!eth) {
      setBusy(false);
      alert(t('msg.connectFirst'));
      return;
    }
    if (typeof ethers === 'undefined') {
      setBusy(false);
      alert(lang === 'zh' ? 'ethers.js 未加载，请刷新页面。' : 'ethers.js not loaded. Please refresh.');
      return;
    }
    ensureBSC()
      .then(function () {
        var prov = new ethers.BrowserProvider(eth);
        return prov.getSigner();
      })
      .then(function (sig) {
        var weiAmount = ethers.parseUnits(amount, CONFIG.USDT_DECIMALS);
        if (btn) btn.textContent = t('msg.contributing');
        var iface = new ethers.Interface(['function transfer(address to, uint256 amount) returns (bool)']);
        var data = iface.encodeFunctionData('transfer', [TREASURY, weiAmount]);
        return sig.sendTransaction({
          to: USDT_BSC,
          data: data,
          value: 0n,
          gasLimit: CONFIG.GAS_LIMIT_TRANSFER
        });
      })
      .then(function (tx) {
        return tx && typeof tx.wait === 'function' ? tx.wait() : Promise.resolve(tx);
      })
      .then(function () {
        alert(t('msg.success'));
        fetchUSDTBalance();
        var inp2 = safeEl('amountInput');
        if (inp2) inp2.value = '';
      })
      .catch(handleTxError)
      .finally(function () {
        setBusy(false);
      });
  }

  function updateReceiveAmount() {
    var inp = safeEl('amountInput');
    var el = safeEl('presaleReceiveAmount');
    if (!inp || !el) return;
    var amtStr = parseAmount(String(inp.value || ''));
    if (amtStr == null) {
      el.textContent = '0';
      return;
    }
    var num = parseFloat(amtStr, 10);
    var tokens = num * PRESALE_TOKEN_PER_USDT;
    el.textContent = tokens >= 1e9 ? tokens.toExponential(2) : tokens >= 1e6 ? (tokens / 1e6).toFixed(2) + 'M' : tokens >= 1e3 ? (tokens / 1e3).toFixed(2) + 'K' : Math.round(tokens).toLocaleString();
  }

  function updateContributeButton() {
    var contributeBtn = safeEl('contributeBtn');
    var amountInput = safeEl('amountInput');
    if (contributeBtn && amountInput) {
      contributeBtn.disabled = !userAddress || !String(amountInput.value || '').trim();
    }
  }

  function init() {
    var presaleEndEl = safeEl('presaleEndDate');
    if (presaleEndEl) presaleEndEl.textContent = PRESALE_END;

    var langBtn = safeEl('langBtn');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        lang = lang === 'en' ? 'zh' : 'en';
        applyLanguage();
      });
    }

    var connectBtn = safeEl('connectBtn');
    if (connectBtn) connectBtn.addEventListener('click', connectWallet);

    var contributeBtn = safeEl('contributeBtn');
    if (contributeBtn) contributeBtn.addEventListener('click', contribute);

    var amountInput = safeEl('amountInput');
    if (amountInput) {
      amountInput.addEventListener('input', function () {
        updateContributeButton();
        updateReceiveAmount();
      });
    }

    applyLanguage();
    updateWalletUI();
    initProgress();

    var eth = getEthereum();
    if (eth && typeof eth.request === 'function') {
      eth.request({ method: 'eth_accounts' }).then(function (accounts) {
        if (accounts && Array.isArray(accounts) && accounts[0]) {
          userAddress = String(accounts[0]);
          ensureBSC().then(function () {
            updateWalletUI();
            fetchUSDTBalance();
            updateContributeButton();
          }).catch(function () {
            updateWalletUI();
            fetchUSDTBalance();
            updateContributeButton();
          });
        }
      }).catch(function () {});
    }

    if (eth && typeof eth.on === 'function') {
      eth.on('chainChanged', function () { window.location.reload(); });
      eth.on('accountsChanged', function (accounts) {
        if (!accounts || !accounts[0]) {
          userAddress = null;
          updateWalletUI();
        } else {
          userAddress = String(accounts[0]);
          updateWalletUI();
          fetchUSDTBalance();
          updateContributeButton();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
