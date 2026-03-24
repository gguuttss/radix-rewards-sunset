import {
  DataRequestBuilder,
  RadixDappToolkit,
} from "@radixdlt/radix-dapp-toolkit";
import { GatewayApiClient } from "@radixdlt/babylon-gateway-api-sdk";
import { CONFIG } from "./config";

export const rdt = RadixDappToolkit({
  dAppDefinitionAddress: CONFIG.dAppDefinitionAddress,
  networkId: CONFIG.networkId,
});

rdt.walletApi.setRequestData(
  DataRequestBuilder.accounts().atLeast(1),
);

export const gatewayApi = GatewayApiClient.initialize({
  networkId: CONFIG.networkId,
  applicationName: "Radix Rewards Sunset",
});

/** Fetch the LP token balance for a given account address. Returns "0" if none found. */
export const getAccountLpBalance = async (
  accountAddress: string,
): Promise<string> => {
  const response =
    await gatewayApi.state.getEntityDetailsVaultAggregated(accountAddress);

  const lpResource = response.fungible_resources.items.find(
    (r) => r.resource_address === CONFIG.lpTokenAddress,
  );

  if (!lpResource || lpResource.vaults.items.length === 0) {
    return "0";
  }

  let total = 0;
  for (const vault of lpResource.vaults.items) {
    total += parseFloat(vault.amount);
  }

  return total.toString();
};
