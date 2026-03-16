import { h, Component } from "preact";

interface RewardsComponentProps {
  message: string;
  onRequestClaimReward: () => any;
  isRewardAvailable: boolean;
}

export default ({
  message,
  onRequestClaimReward,
  isRewardAvailable
}: RewardsComponentProps) => (
  <div class="rewards-container">
    <h4 class="h4-sm">{message}</h4>
    <button
      onClick={onRequestClaimReward}
      disabled={!isRewardAvailable}
      class="btn btn-secondary btn-rewards"
      style="max-width: 150px;"
    >
    <p class="p-sm" style="color: white">
      GET REWARDS
      </p>
    </button>
  </div>
);
