import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  Send,
  ShieldCheck,
  Unplug,
  Wallet,
} from 'lucide-react';
import momiCoinContractSource from '../../../contracts/MomiCoin.sol?raw';
import { useMomi } from '../../context/MomiContext';
import {
  EVM_NETWORKS,
  addTokenToWalletWatchlist,
  buildExplorerAddressUrl,
  connectInjectedWallet,
  extractWeb3ErrorMessage,
  getDefaultTargetChainId,
  getNetworkByChainId,
  hasWeb3WalletExtension,
  loadConfiguredTokenAddress,
  normalizeEvmAddress,
  readActiveWalletSession,
  readErc20TokenDetails,
  saveConfiguredTokenAddress,
  sendErc20Transfer,
  shortenAddress,
  subscribeToWalletEvents,
  switchOrAddEvmNetwork,
  type Erc20TokenDetails,
  type Web3TransferReceipt,
} from '../../lib/web3';

export const Web3WalletPanel: React.FC = () => {
  const { showNotice } = useMomi();

  const [hasProvider] = useState<boolean>(() => hasWeb3WalletExtension());
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [nativeBalance, setNativeBalance] = useState<string>('0.0000');
  const [connecting, setConnecting] = useState<boolean>(false);

  const [contractInput, setContractInput] = useState<string>(() => loadConfiguredTokenAddress());
  const [tokenDetails, setTokenDetails] = useState<Erc20TokenDetails | null>(null);
  const [loadingToken, setLoadingToken] = useState<boolean>(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [recipientInput, setRecipientInput] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('10');
  const [sendingTx, setSendingTx] = useState<boolean>(false);
  const [lastReceipt, setLastReceipt] = useState<Web3TransferReceipt | null>(null);

  const [copiedAddress, setCopiedAddress] = useState<boolean>(false);
  const [copiedSolidity, setCopiedSolidity] = useState<boolean>(false);
  const [showDeployGuide, setShowDeployGuide] = useState<boolean>(false);

  const activeNetwork = getNetworkByChainId(chainId);
  const defaultTargetChainId = getDefaultTargetChainId();

  const loadTokenForAccount = useCallback(
    async (addr: string, contractAddr: string) => {
      const normalized = normalizeEvmAddress(contractAddr);
      if (!normalized) {
        setTokenDetails(null);
        setTokenError(null);
        return;
      }

      setLoadingToken(true);
      setTokenError(null);
      try {
        const details = await readErc20TokenDetails(normalized, addr);
        setTokenDetails(details);
        saveConfiguredTokenAddress(normalized);
      } catch (err) {
        setTokenDetails(null);
        setTokenError(extractWeb3ErrorMessage(err));
      } finally {
        setLoadingToken(false);
      }
    },
    []
  );

  const refreshWalletSession = useCallback(async () => {
    const session = await readActiveWalletSession();
    if (!session) {
      setWalletAddress(null);
      setChainId(null);
      setNativeBalance('0.0000');
      setTokenDetails(null);
      return;
    }

    setWalletAddress(session.address);
    setChainId(session.chainId);
    setNativeBalance(session.nativeBalance);

    if (contractInput.trim()) {
      await loadTokenForAccount(session.address, contractInput);
    }
  }, [contractInput, loadTokenForAccount]);

  useEffect(() => {
    refreshWalletSession();
  }, [refreshWalletSession]);

  useEffect(() => {
    return subscribeToWalletEvents({
      onAccountsChanged: (accounts) => {
        if (!accounts || accounts.length === 0) {
          setWalletAddress(null);
          setTokenDetails(null);
          setNativeBalance('0.0000');
          showNotice('Web3 wallet disconnected.', 'info');
          return;
        }
        refreshWalletSession();
      },
      onChainChanged: () => {
        refreshWalletSession();
      },
    });
  }, [refreshWalletSession, showNotice]);

  const handleConnectWallet = async () => {
    setConnecting(true);
    try {
      const session = await connectInjectedWallet();
      setWalletAddress(session.address);
      setChainId(session.chainId);
      setNativeBalance(session.nativeBalance);
      showNotice(`Connected ${shortenAddress(session.address)}`, 'success');

      if (contractInput.trim()) {
        await loadTokenForAccount(session.address, contractInput);
      }
    } catch (err) {
      showNotice(extractWeb3ErrorMessage(err), 'error');
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setWalletAddress(null);
    setChainId(null);
    setNativeBalance('0.0000');
    setTokenDetails(null);
    setLastReceipt(null);
    showNotice('Wallet session cleared in MomiGram.', 'info');
  };

  const handleSwitchNetwork = async (nextChainId: number) => {
    try {
      await switchOrAddEvmNetwork(nextChainId);
      await refreshWalletSession();
      const target = getNetworkByChainId(nextChainId);
      if (target) {
        showNotice(`Switched network to ${target.name}`, 'success');
      }
    } catch (err) {
      showNotice(extractWeb3ErrorMessage(err), 'error');
    }
  };

  const handleLoadContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress) {
      showNotice('Connect your Web3 wallet first.', 'error');
      return;
    }
    const normalized = normalizeEvmAddress(contractInput);
    if (!normalized) {
      setTokenError('Enter a valid ERC-20 contract address starting with 0x.');
      return;
    }
    setContractInput(normalized);
    await loadTokenForAccount(walletAddress, normalized);
  };

  const handleAddTokenToWallet = async () => {
    if (!tokenDetails) return;
    try {
      const added = await addTokenToWalletWatchlist(
        tokenDetails.address,
        tokenDetails.symbol,
        tokenDetails.decimals
      );
      if (added) {
        showNotice(`${tokenDetails.symbol} added to your wallet list!`, 'success');
      }
    } catch (err) {
      showNotice(extractWeb3ErrorMessage(err), 'error');
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !tokenDetails) {
      showNotice('Connect a wallet and load an ERC-20 contract first.', 'error');
      return;
    }

    setSendingTx(true);
    setLastReceipt(null);
    try {
      const receipt = await sendErc20Transfer(
        tokenDetails.address,
        recipientInput,
        amountInput,
        tokenDetails.decimals,
        tokenDetails.symbol
      );
      setLastReceipt(receipt);
      setRecipientInput('');
      showNotice(
        `Sent ${receipt.amount} ${receipt.symbol} on-chain!`,
        'success'
      );
      await refreshWalletSession();
    } catch (err) {
      showNotice(extractWeb3ErrorMessage(err), 'error');
    } finally {
      setSendingTx(false);
    }
  };

  const handleCopyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard?.writeText(walletAddress).catch(() => {});
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 1500);
  };

  const handleCopySolidity = () => {
    navigator.clipboard?.writeText(momiCoinContractSource).catch(() => {});
    setCopiedSolidity(true);
    showNotice('Copied MomiCoin.sol ERC-20 contract to clipboard.', 'success');
    setTimeout(() => setCopiedSolidity(false), 1800);
  };

  const explorerAccountUrl = walletAddress
    ? buildExplorerAddressUrl(chainId, walletAddress)
    : null;

  return (
    <div className="space-y-4">
      {/* Wallet Connection Card */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Wallet className="w-4 h-4 text-emerald-400 shrink-0" />
            <h3 className="text-xs font-bold text-zinc-100 truncate">
              Web3 Wallet & On-Chain Balance
            </h3>
          </div>
          {walletAddress && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-[11px] font-medium text-zinc-400 hover:text-zinc-100 transition whitespace-nowrap shrink-0"
            >
              <Unplug className="w-3 h-3" />
              Disconnect
            </button>
          )}
        </div>

        {!walletAddress ? (
          <div className="space-y-3">
            <p className="text-xs text-zinc-400 leading-relaxed">
              Connect MetaMask, Coinbase Wallet, or a mobile Web3 wallet browser to check real
              ERC-20 token balances and send verified transfers on Base, Polygon, or Ethereum.
            </p>

            {!hasProvider && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 leading-relaxed">
                No browser Web3 wallet detected in this view. Open MomiGram in a browser with
                MetaMask installed (or inside MetaMask / Trust Wallet browser) to sign real
                transactions.
              </div>
            )}

            <button
              type="button"
              onClick={handleConnectWallet}
              disabled={connecting}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition flex items-center justify-center gap-2"
            >
              <Link2 className="w-4 h-4" />
              {connecting ? 'Connecting Wallet...' : 'Connect Web3 Wallet'}
            </button>
          </div>
        ) : (
          <div className="space-y-3 pt-1 border-t border-zinc-800/80">
            {/* Connected Account & Native Balance */}
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] text-zinc-400 block">Connected Account</span>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs font-bold text-zinc-100 font-mono tabular-nums">
                    {shortenAddress(walletAddress)}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="p-1 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
                    aria-label="Copy wallet address"
                  >
                    {copiedAddress ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  {explorerAccountUrl && (
                    <a
                      href={explorerAccountUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 rounded-md text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition"
                      aria-label="View address on block explorer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[11px] text-zinc-400 block">Gas Balance</span>
                <span className="text-sm font-bold text-emerald-400 tabular-nums">
                  {nativeBalance} {activeNetwork?.nativeSymbol || 'ETH'}
                </span>
              </div>
            </div>

            {/* Network Switcher */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
              <label htmlFor="evm-network-select" className="text-[11px] text-zinc-400 shrink-0">
                Active Network
              </label>
              <div className="flex items-center gap-2 min-w-0">
                <select
                  id="evm-network-select"
                  value={activeNetwork ? String(activeNetwork.chainId) : String(defaultTargetChainId)}
                  onChange={(e) => handleSwitchNetwork(Number(e.target.value))}
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-zinc-100 focus:outline-none focus:border-emerald-500 max-w-[190px] truncate"
                >
                  {EVM_NETWORKS.map((net) => (
                    <option key={net.chainId} value={net.chainId}>
                      {net.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={refreshWalletSession}
                  className="p-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-100 transition"
                  aria-label="Refresh on-chain balances"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ERC-20 Token Contract Loader & Balance */}
      <form
        onSubmit={handleLoadContract}
        className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-400 shrink-0" />
            <h3 className="text-xs font-bold text-zinc-100">ERC-20 Token Contract (MOMI)</h3>
          </div>
          {tokenDetails && (
            <button
              type="button"
              onClick={handleAddTokenToWallet}
              className="text-[11px] font-semibold text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              Add to MetaMask
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={contractInput}
            onChange={(e) => setContractInput(e.target.value)}
            placeholder="0x... deployed ERC-20 contract address"
            aria-label="ERC-20 Token Contract Address"
            className="flex-1 min-w-0 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 font-mono focus:outline-none focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={loadingToken}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-60 text-zinc-100 text-xs font-semibold transition whitespace-nowrap shrink-0"
          >
            {loadingToken ? 'Loading...' : 'Load Token'}
          </button>
        </div>

        {tokenError && (
          <p className="text-[11px] text-rose-400 leading-relaxed">{tokenError}</p>
        )}

        {tokenDetails && (
          <div className="pt-3 border-t border-zinc-800/80 grid grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] text-zinc-400 block">
                {tokenDetails.name} ({tokenDetails.symbol})
              </span>
              <span className="text-lg font-bold text-emerald-400 tabular-nums">
                {tokenDetails.balanceFormatted} {tokenDetails.symbol}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-zinc-400 block">Total Supply</span>
              <span className="text-xs font-semibold text-zinc-200 tabular-nums">
                {tokenDetails.totalSupplyFormatted} {tokenDetails.symbol}
              </span>
              <span className="text-[11px] text-zinc-500 block tabular-nums">
                {tokenDetails.decimals} decimals
              </span>
            </div>
          </div>
        )}
      </form>

      {/* Real On-Chain ERC-20 Transfer Form */}
      {walletAddress && tokenDetails && (
        <form
          onSubmit={handleTransfer}
          className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-3"
        >
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-teal-400 shrink-0" />
            <h3 className="text-xs font-bold text-zinc-100">
              Send {tokenDetails.symbol} On-Chain
            </h3>
          </div>

          <div>
            <label htmlFor="erc20-recipient" className="text-[11px] text-zinc-400 block mb-1">
              Recipient Wallet Address
            </label>
            <input
              id="erc20-recipient"
              type="text"
              value={recipientInput}
              onChange={(e) => setRecipientInput(e.target.value)}
              placeholder="0x..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-100 placeholder-zinc-600 font-mono focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label htmlFor="erc20-amount" className="text-[11px] text-zinc-400 block mb-1">
              Amount ({tokenDetails.symbol})
            </label>
            <input
              id="erc20-amount"
              type="number"
              step="any"
              min="0"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-100 tabular-nums focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={sendingTx}
            className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition"
          >
            {sendingTx ? 'Confirm in Wallet...' : `Send ${tokenDetails.symbol} Transfer`}
          </button>

          {lastReceipt && (
            <div className="pt-2.5 border-t border-zinc-800/80 text-[11px] space-y-1">
              <div className="flex items-center justify-between text-emerald-400 font-semibold">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Confirmed On-Chain
                </span>
                <span className="tabular-nums">
                  -{lastReceipt.amount} {lastReceipt.symbol}
                </span>
              </div>
              <div className="flex items-center justify-between text-zinc-400">
                <span className="font-mono">{shortenAddress(lastReceipt.txHash)}</span>
                {lastReceipt.explorerUrl && (
                  <a
                    href={lastReceipt.explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-400 hover:underline font-medium"
                  >
                    View Explorer
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          )}
        </form>
      )}

      {/* Deploy MomiCoin.sol Helper Accordion */}
      <div className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl">
        <button
          type="button"
          onClick={() => setShowDeployGuide((prev) => !prev)}
          className="w-full flex items-center justify-between gap-2 text-left"
        >
          <div>
            <h4 className="text-xs font-bold text-zinc-100">
              Deploy MomiCoin (MOMI) ERC-20 Contract
            </h4>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Need your own token contract? Copy Solidity & deploy via Remix + MetaMask
            </p>
          </div>
          {showDeployGuide ? (
            <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />
          )}
        </button>

        {showDeployGuide && (
          <div className="mt-3 pt-3 border-t border-zinc-800/80 space-y-2.5 text-[11px] text-zinc-300 leading-relaxed">
            <ol className="list-decimal list-inside space-y-1">
              <li>
                Open Remix IDE and create <span className="font-mono text-zinc-100">MomiCoin.sol</span>.
              </li>
              <li>Compile with Solidity <span className="font-mono text-zinc-100">0.8.20</span>.</li>
              <li>
                Under Deploy, choose <span className="font-semibold text-zinc-100">Injected Provider - MetaMask</span> on Base Sepolia (free test ETH) or Base/Polygon Mainnet.
              </li>
              <li>
                Pass initial supply <span className="font-mono text-zinc-100">100000000</span> (100M MOMI), deploy, and paste the contract address above.
              </li>
            </ol>

            <button
              type="button"
              onClick={handleCopySolidity}
              className="w-full min-h-[40px] py-2 px-3 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-100 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              {copiedSolidity ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Copied MomiCoin.sol Source
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy MomiCoin.sol ERC-20 Code
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
