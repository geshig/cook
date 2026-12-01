import { ActivateTrialButton } from "@/components/ActivateTrialButton";
import { ManageBillingButton } from "@/components/ManageBillingButton";

function bgDate(iso: string) {
  return new Date(iso).toLocaleDateString("bg-BG", { day: "numeric", month: "long", year: "numeric" });
}

/**
 * Book owners: the free months of new recipes, either running or waiting to be
 * claimed. Claiming opens a Stripe page with 0 € today and the price after it.
 */
export function BonusBanner({
  trialEndsAt,
  months = 3,
  justClaimed = false,
  lockedCount = 0,
}: {
  trialEndsAt: string | null;
  months?: 3 | 1;
  /** Back from Stripe; the webhook may need a few seconds to confirm. */
  justClaimed?: boolean;
  /** Recipes this owner can't open yet: shown as the reason to claim. */
  lockedCount?: number;
}) {
  const period = months === 3 ? "3 месеца" : "1 месец";
  if (trialEndsAt) {
    return (
      <div className="bonus" id="bonus">
        <div className="bonus-text">
          <b>🎁 Новите рецепти са безплатни за теб до {bgDate(trialEndsAt)}</b>
          <span>
            Всеки месец добавям 3–4 нови рецепти и ги виждаш веднага. След {bgDate(trialEndsAt)} абонаментът е
            5,99 € на месец, ако не го спреш. Спираш го с едно натискане от „Управлявай“. Напомням ти 7
            дни преди това, а ако забравиш, ти връщам парите.
          </span>
        </div>
        <ManageBillingButton label="Управлявай" className="btn" />
      </div>
    );
  }
  if (justClaimed) {
    return (
      <div className="bonus" id="bonus">
        <div className="bonus-text">
          <b>🎉 Бонусът ти е взет</b>
          <span>Активира се до минута. Презареди страницата, ако още не виждаш новите рецепти.</span>
        </div>
      </div>
    );
  }
  return (
    <div className="bonus bonus-claim" id="bonus">
      <div className="bonus-text">
        <span className="bonus-kicker">Бонус към книгата</span>
        <b>🎁 Вземи {period} нови рецепти безплатно</b>
        {lockedCount > 0 && (
          <span className="bonus-locked">
            🔒 Вече има <strong>{lockedCount}</strong> нови рецепти, които още не виждаш
          </span>
        )}
        <span>
          Всеки месец 3–4 нови рецепти. Днес плащаш 0 €, после 5,99 € на месец и го спираш, когато
          поискаш. Напомням ти 7 дни преди първото плащане, а ако забравиш, ти връщам парите.
        </span>
      </div>
      <ActivateTrialButton>Вземи ги безплатно</ActivateTrialButton>
    </div>
  );
}
