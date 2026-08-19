export type PostRevealForkOptionId = "retain" | "instant_sell" | "redeem";

export type PostRevealForkLayoutId = "three-stack" | "two-column";

/**
 * Pure layout contract for the F3 fork.
 * buybackEnabled=false must be a first-class two-option layout — never a
 * disabled third button or an empty gap.
 */
export function postRevealForkOptions(
  buybackEnabled: boolean,
): PostRevealForkOptionId[] {
  if (buybackEnabled) {
    return ["retain", "instant_sell", "redeem"];
  }
  return ["retain", "redeem"];
}

export function postRevealForkLayout(
  buybackEnabled: boolean,
): PostRevealForkLayoutId {
  return buybackEnabled ? "three-stack" : "two-column";
}

export interface PostRevealForkSnapshot {
  layout: PostRevealForkLayoutId;
  options: PostRevealForkOptionId[];
  /** Stable keys for UI copy — component resolves REGISTER-aware redeem labels. */
  optionKeys: PostRevealForkOptionId[];
  buybackEnabled: boolean;
}

export function describePostRevealFork(
  buybackEnabled: boolean,
): PostRevealForkSnapshot {
  const options = postRevealForkOptions(buybackEnabled);
  return {
    layout: postRevealForkLayout(buybackEnabled),
    options,
    optionKeys: options,
    buybackEnabled,
  };
}

/** Golden snapshots — asserted by `npm test`. */
export const POST_REVEAL_FORK_SNAPSHOTS = {
  buybackOn: describePostRevealFork(true),
  buybackOff: describePostRevealFork(false),
} as const;
