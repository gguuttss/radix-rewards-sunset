const params = new URLSearchParams(window.location.search);

/**
 * For local testing with different tokens, use URL params:
 * ?pool=pool_rdx1...&lp=resource_rdx1...
 */
export const CONFIG = {
  networkId: 1,
  gatewayUrl: "https://mainnet-gateway.radixdlt.com",
  dAppDefinitionAddress:
    "account_rdx129zzrj4mwjwec8e6rmsvcz0hx4lp7uj3kf73w8rd2fek4cryaemewh",
  vesterComponent:
    "component_rdx1cptwph6dnf4sqv8fgs8wg03l6dv5h6hu47fr78lhs3wasanll8ukzg",
  poolAddress:
    params.get("pool") ??
    "pool_rdx1cnlnm37mgewcmxjuqhgh0x8znlvreh5za07m8g7gh5r5jsx30ze38g",
  lpTokenAddress:
    params.get("lp") ??
    "resource_rdx1tk8wzyckjje4t6pz35m54ygdj4sfqkpgv8953l6w7rejhzq3nmxu9f",
  githubUrl: "https://github.com/radixdlt/radix-incentives",
} as const;
