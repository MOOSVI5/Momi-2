import {
  BrowserProvider,
  Contract,
  formatEther,
  formatUnits,
  getAddress,
  isAddress,
  parseUnits,
} from 'ethers';
import { safeStorage } from './supabase';

export interface EvmNetworkConfig {
  chainId: number;
  hexChainId: string;
  name: string;
  shortName: string;
  nativeSymbol: string;
  rpcUrl: string;
  explorerBaseUrl: string;
  isTestnet: boolean;
}

export const EVM_NETWORKS: ReadonlyArray<EvmNetworkConfig> = [
  {
    chainId: 84532,
    hexChainId: '0x14a34',
    name: 'Base Sepolia Testnet',
    shortName: 'Base Sepolia',
    nativeSymbol: 'ETH',
    rpcUrl: 'https://sepolia.base.org',
    explorerBaseUrl: 'https://sepolia.basescan.org',
    isTestnet: true,
  },
  {
    chainId: 8453,
    hexChainId: '0x2105',
    name: 'Base Mainnet',
    shortName: 'Base',
    nativeSymbol: 'ETH',
    rpcUrl: 'https://mainnet.base.org',
    explorerBaseUrl: 'https://basescan.org',
    isTestnet: false,
  },
  {
    chainId: 137,
    hexChainId: '0x89',
    name: 'Polygon PoS',
    shortName: 'Polygon',
    nativeSymbol: 'POL',
    rpcUrl: 'https://polygon-rpc.com',
    explorerBaseUrl: 'https://polygonscan.com',
    isTestnet: false,
  },
  {
    chainId: 80002,
    hexChainId: '0x13882',
    name: 'Polygon Amoy Testnet',
    shortName: 'Amoy',
    nativeSymbol: 'POL',
    rpcUrl: 'https://rpc-amoy.polygon.technology',
    explorerBaseUrl: 'https://amoy.polygonscan.com',
    isTestnet: true,
  },
  {
    chainId: 11155111,
    hexChainId: '0xaa36a7',
    name: 'Ethereum Sepolia',
    shortName: 'Sepolia',
    nativeSymbol: 'ETH',
    rpcUrl: 'https://rpc.sepolia.org',
    explorerBaseUrl: 'https://sepolia.etherscan.io',
    isTestnet: true,
  },
  {
    chainId: 1,
    hexChainId: '0x1',
    name: 'Ethereum Mainnet',
    shortName: 'Ethereum',
    nativeSymbol: 'ETH',
    rpcUrl: 'https://eth.llamarpc.com',
    explorerBaseUrl: 'https://etherscan.io',
    isTestnet: false,
  },
];

const ERC20_ABI = [
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)',
  'function totalSupply() view returns (uint256)',
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
];

const TOKEN_STORAGE_KEY = 'momigram_erc20_contract_address';

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] | Record<string, unknown> }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
}

export interface Erc20TokenDetails {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  balanceFormatted: string;
  rawBalance: string;
  totalSupplyFormatted: string;
}

export interface Web3TransferReceipt {
  txHash: string;
  chainId: number;
  toAddress: string;
  amount: string;
  symbol: string;
  explorerUrl: string | null;
}

function getInjectedProvider(): Eip1193Provider | null {
  if (typeof window === 'undefined') return null;
  const eth = (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
  if (!eth || typeof eth.request !== 'function') {
    return null;
  }
  return eth;
}

export function hasWeb3WalletExtension(): boolean {
  return getInjectedProvider() !== null;
}

export function getNetworkByChainId(chainId: number | null): EvmNetworkConfig | null {
  if (!chainId) return null;
  return EVM_NETWORKS.find((n) => n.chainId === chainId) || null;
}

export function getDefaultTargetChainId(): number {
  const raw = import.meta.env?.VITE_MOMI_CHAIN_ID;
  const parsed = Number(raw);
  if (Number.isInteger(parsed) && getNetworkByChainId(parsed)) {
    return parsed;
  }
  return 84532; // Base Sepolia testnet by default until mainnet launch
}

export function normalizeEvmAddress(raw: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed || !isAddress(trimmed)) {
    return null;
  }
  try {
    return getAddress(trimmed);
  } catch {
    return null;
  }
}

export function loadConfiguredTokenAddress(): string {
  const saved = safeStorage.getItem(TOKEN_STORAGE_KEY);
  const fromSaved = saved ? normalizeEvmAddress(saved) : null;
  if (fromSaved) return fromSaved;

  const envAddr = import.meta.env?.VITE_MOMI_TOKEN_ADDRESS;
  const fromEnv = typeof envAddr === 'string' ? normalizeEvmAddress(envAddr) : null;
  return fromEnv || '';
}

export function saveConfiguredTokenAddress(address: string): string {
  const normalized = normalizeEvmAddress(address);
  if (!normalized) {
    safeStorage.removeItem(TOKEN_STORAGE_KEY);
    return '';
  }
  safeStorage.setItem(TOKEN_STORAGE_KEY, normalized);
  return normalized;
}

export function shortenAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function buildExplorerTxUrl(chainId: number | null, txHash: string): string | null {
  const network = getNetworkByChainId(chainId);
  if (!network) return null;
  const cleanHash = (txHash || '').trim();
  if (!/^0x[0-9a-fA-F]{64}$/.test(cleanHash)) {
    return null;
  }
  return `${network.explorerBaseUrl}/tx/${cleanHash}`;
}

export function buildExplorerAddressUrl(chainId: number | null, address: string): string | null {
  const network = getNetworkByChainId(chainId);
  const normalized = normalizeEvmAddress(address);
  if (!network || !normalized) return null;
  return `${network.explorerBaseUrl}/address/${normalized}`;
}

export function extractWeb3ErrorMessage(err: unknown): string {
  if (!err || typeof err !== 'object') {
    return 'Wallet request failed.';
  }
  const maybe = err as { code?: number | string; shortMessage?: string; message?: string };
  if (maybe.code === 4001 || maybe.code === 'ACTION_REJECTED') {
    return 'Request cancelled in your wallet.';
  }
  if (maybe.shortMessage && typeof maybe.shortMessage === 'string') {
    return maybe.shortMessage;
  }
  if (maybe.message && typeof maybe.message === 'string') {
    return maybe.message.slice(0, 160);
  }
  return 'Wallet interaction failed.';
}

export async function connectInjectedWallet(): Promise<{
  address: string;
  chainId: number;
  nativeBalance: string;
}> {
  const eth = getInjectedProvider();
  if (!eth) {
    throw new Error('No Web3 wallet detected. Install MetaMask or open MomiGram in a Web3 browser.');
  }

  const provider = new BrowserProvider(eth);
  const accounts = (await provider.send('eth_requestAccounts', [])) as string[];
  const rawAddress = accounts?.[0];
  const address = normalizeEvmAddress(rawAddress || '');
  if (!address) {
    throw new Error('Wallet returned no active EVM account.');
  }

  const network = await provider.getNetwork();
  const chainId = Number(network.chainId);
  const balWei = await provider.getBalance(address);

  return {
    address,
    chainId,
    nativeBalance: Number(formatEther(balWei)).toFixed(4),
  };
}

export async function readActiveWalletSession(): Promise<{
  address: string;
  chainId: number;
  nativeBalance: string;
} | null> {
  const eth = getInjectedProvider();
  if (!eth) return null;

  try {
    const provider = new BrowserProvider(eth);
    const accounts = (await provider.send('eth_accounts', [])) as string[];
    const address = normalizeEvmAddress(accounts?.[0] || '');
    if (!address) return null;

    const network = await provider.getNetwork();
    const chainId = Number(network.chainId);
    const balWei = await provider.getBalance(address);
    return {
      address,
      chainId,
      nativeBalance: Number(formatEther(balWei)).toFixed(4),
    };
  } catch {
    return null;
  }
}

export async function switchOrAddEvmNetwork(targetChainId: number): Promise<void> {
  const eth = getInjectedProvider();
  if (!eth) {
    throw new Error('No Web3 wallet detected.');
  }
  const network = getNetworkByChainId(targetChainId);
  if (!network) {
    throw new Error('Unsupported network selected.');
  }

  try {
    await eth.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: network.hexChainId }],
    });
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 4902) {
      await eth.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: network.hexChainId,
            chainName: network.name,
            nativeCurrency: {
              name: network.nativeSymbol,
              symbol: network.nativeSymbol,
              decimals: 18,
            },
            rpcUrls: [network.rpcUrl],
            blockExplorerUrls: [network.explorerBaseUrl],
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

export async function readErc20TokenDetails(
  contractAddress: string,
  walletAddress: string
): Promise<Erc20TokenDetails> {
  const eth = getInjectedProvider();
  if (!eth) {
    throw new Error('Connect a Web3 wallet first.');
  }
  const validContract = normalizeEvmAddress(contractAddress);
  const validWallet = normalizeEvmAddress(walletAddress);
  if (!validContract) {
    throw new Error('Enter a valid ERC-20 contract address (0x...).');
  }
  if (!validWallet) {
    throw new Error('Connect a valid wallet address first.');
  }

  const provider = new BrowserProvider(eth);
  const code = await provider.getCode(validContract);
  if (!code || code === '0x') {
    throw new Error('No contract deployed at this address on the active network.');
  }

  const contract = new Contract(validContract, ERC20_ABI, provider);
  const [name, symbol, decimalsRaw, rawBal, rawTotalSupply] = await Promise.all([
    contract.name(),
    contract.symbol(),
    contract.decimals(),
    contract.balanceOf(validWallet),
    contract.totalSupply(),
  ]);

  const decimals = Number(decimalsRaw);
  const formatted = formatUnits(rawBal, decimals);
  const supplyFormatted = formatUnits(rawTotalSupply, decimals);

  return {
    address: validContract,
    name: String(name),
    symbol: String(symbol),
    decimals,
    balanceFormatted: Number(formatted).toLocaleString(undefined, { maximumFractionDigits: 4 }),
    rawBalance: formatted,
    totalSupplyFormatted: Number(supplyFormatted).toLocaleString(undefined, {
      maximumFractionDigits: 0,
    }),
  };
}

export async function sendErc20Transfer(
  contractAddress: string,
  toAddress: string,
  amountStr: string,
  decimals: number,
  symbol: string
): Promise<Web3TransferReceipt> {
  const eth = getInjectedProvider();
  if (!eth) {
    throw new Error('No Web3 wallet detected.');
  }
  const validContract = normalizeEvmAddress(contractAddress);
  const validRecipient = normalizeEvmAddress(toAddress);
  if (!validContract) {
    throw new Error('Valid ERC-20 contract address required.');
  }
  if (!validRecipient) {
    throw new Error('Enter a valid recipient 0x wallet address.');
  }

  const trimmedAmount = (amountStr || '').trim();
  const numAmount = Number(trimmedAmount);
  if (!trimmedAmount || Number.isNaN(numAmount) || numAmount <= 0) {
    throw new Error('Enter a positive token amount.');
  }

  const parsedAmount = parseUnits(trimmedAmount, decimals);
  const provider = new BrowserProvider(eth);
  const signer = await provider.getSigner();
  const network = await provider.getNetwork();
  const chainId = Number(network.chainId);

  const contract = new Contract(validContract, ERC20_ABI, signer);
  const tx = await contract.transfer(validRecipient, parsedAmount);
  await tx.wait(1);

  return {
    txHash: tx.hash,
    chainId,
    toAddress: validRecipient,
    amount: trimmedAmount,
    symbol,
    explorerUrl: buildExplorerTxUrl(chainId, tx.hash),
  };
}

export async function addTokenToWalletWatchlist(
  contractAddress: string,
  symbol: string,
  decimals: number
): Promise<boolean> {
  const eth = getInjectedProvider();
  const validContract = normalizeEvmAddress(contractAddress);
  if (!eth || !validContract) return false;

  const cleanSymbol = symbol.replace(/[^a-zA-Z0-9]/g, '').slice(0, 11) || 'MOMI';
  const result = await eth.request({
    method: 'wallet_watchAsset',
    params: {
      type: 'ERC20',
      options: {
        address: validContract,
        symbol: cleanSymbol,
        decimals,
      },
    } as unknown as Record<string, unknown>,
  });
  return Boolean(result);
}

export function subscribeToWalletEvents(handlers: {
  onAccountsChanged: (accounts: string[]) => void;
  onChainChanged: (chainIdHex: string) => void;
}): () => void {
  const eth = getInjectedProvider();
  if (!eth || !eth.on || !eth.removeListener) {
    return () => {};
  }

  const handleAccounts = (accounts: unknown) => {
    if (Array.isArray(accounts)) {
      handlers.onAccountsChanged(accounts.filter((a): a is string => typeof a === 'string'));
    }
  };

  const handleChain = (chainIdHex: unknown) => {
    if (typeof chainIdHex === 'string') {
      handlers.onChainChanged(chainIdHex);
    }
  };

  eth.on('accountsChanged', handleAccounts);
  eth.on('chainChanged', handleChain);

  return () => {
    eth.removeListener?.('accountsChanged', handleAccounts);
    eth.removeListener?.('chainChanged', handleChain);
  };
}
