// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MomiCoin (MOMI)
 * @notice Standard ERC-20 token contract for the MomiGram creator economy.
 *         Self-contained with zero external imports so it compiles cleanly in Remix IDE,
 *         Foundry, or Hardhat on Base, Polygon, Ethereum, or any EVM testnet.
 */
contract MomiCoin {
    string public constant name = "MomiCoin";
    string public constant symbol = "MOMI";
    uint8 public constant decimals = 18;

    uint256 public constant MAX_SUPPLY = 1_000_000_000 * 10 ** 18; // 1B MOMI hard cap
    uint256 public totalSupply;
    address public owner;

    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "MomiCoin: caller is not owner");
        _;
    }

    /**
     * @param initialSupplyWholeTokens Whole token supply minted to deployer (e.g. 100000000 for 100M MOMI).
     */
    constructor(uint256 initialSupplyWholeTokens) {
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);

        uint256 initialAmount = initialSupplyWholeTokens * 10 ** decimals;
        require(initialAmount <= MAX_SUPPLY, "MomiCoin: exceeds MAX_SUPPLY");
        _mint(msg.sender, initialAmount);
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        require(spender != address(0), "MomiCoin: approve to zero address");
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 currentAllowance = allowance[from][msg.sender];
        require(currentAllowance >= amount, "MomiCoin: insufficient allowance");
        unchecked {
            allowance[from][msg.sender] = currentAllowance - amount;
        }
        _transfer(from, to, amount);
        return true;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply + amount <= MAX_SUPPLY, "MomiCoin: exceeds MAX_SUPPLY");
        _mint(to, amount);
    }

    function burn(uint256 amount) external {
        require(balanceOf[msg.sender] >= amount, "MomiCoin: insufficient balance");
        unchecked {
            balanceOf[msg.sender] -= amount;
            totalSupply -= amount;
        }
        emit Transfer(msg.sender, address(0), amount);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "MomiCoin: zero address");
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function _transfer(address from, address to, uint256 amount) internal {
        require(from != address(0), "MomiCoin: transfer from zero");
        require(to != address(0), "MomiCoin: transfer to zero");
        require(balanceOf[from] >= amount, "MomiCoin: insufficient balance");

        unchecked {
            balanceOf[from] -= amount;
            balanceOf[to] += amount;
        }
        emit Transfer(from, to, amount);
    }

    function _mint(address to, uint256 amount) internal {
        require(to != address(0), "MomiCoin: mint to zero");
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }
}
