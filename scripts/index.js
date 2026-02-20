import 'dotenv/config';

import { ethers } from 'ethers';

const RPC_URL = process.env.RPC_URL;

if (!RPC_URL) {
  console.error('RPC_URL notfound in .env file');
  process.exit(1);
}

const provider = new ethers.JsonRpcProvider(RPC_URL);

const ADDRESS =
  process.env.CHECK_ADDRESS || '0x0000000000000000000000000000000000000001';

async function main() {
  try {
    const network = await provider.getNetwork();

    console.log('------------------------------');
    console.log('CONNECTED');
    console.log('NETWORK:', network.name.toUpperCase());
    console.log('CHAIN ID:', network.chainId.toString());
    console.log('------------------------------');

    const blockNumber = await provider.getBlockNumber();
    console.log('CURRENT BLOCK:', blockNumber);

    const balanceWei = await provider.getBalance(ADDRESS);
    const balanceEth = ethers.formatEther(balanceWei);

    console.log('------------------------------');
    console.log('CHECK ADDRESS:', ADDRESS);
    console.log('BALANCE (ETH):', balanceEth);
    console.log('------------------------------');

    const gasPrice = await provider.getFeeData();

    if (gasPrice.gasPrice) {
      console.log(
        'CURRENT GAS PRICE (GWEI):',
        ethers.formatUnits(gasPrice.gasPrice, 'gwei'),
      );
    } else {
      console.log('CANT GET LEGACY GAS PRICE');
    }

    const intervalMs = Number(process.env.POLL_MS || 5000);

    console.log('\n--------------------------------');
    console.log(`START TRACKING BLOCKS EVERY ${intervalMs} MS`);
    console.log('--------------------------------\n');

    let lastBlock = blockNumber;

    setInterval(async () => {
      try {
        const currentBlock = await provider.getBlockNumber();

        if (currentBlock !== lastBlock) {
          lastBlock = currentBlock;
          console.log('NEW BLOCK:', currentBlock);
        }
      } catch (err) {
        console.log('RPC ERROR:', err.message);
      }
    }, intervalMs);
  } catch (error) {
    console.error('CRITICAL ERROR:', error.message);
  }
}

main();
