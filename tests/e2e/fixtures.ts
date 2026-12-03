import AxeBuilder from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';

type Fixtures = { expectNoSeriousA11yViolations: () => Promise<void> };

export const test = base.extend<Fixtures>({
  expectNoSeriousA11yViolations: async ({ page }, use) => {
    await use(async () => {
      // Axe reads the colours as they are right now, so let entrances and transitions finish: half-faded text fails contrast.
      // Endless loops (the wordmark's glint), scroll-driven reveals and anything not rendered (badges in a folded move
      // list) never finish on their own, so they are left alone.
      await page.evaluate(() =>
        Promise.allSettled(
          document
            .getAnimations()
            .filter(
              (a) =>
                a.timeline === document.timeline &&
                a.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY &&
                (a.effect as KeyframeEffect | null)?.target?.checkVisibility() !== false,
            )
            .map((a) => a.finished),
        ),
      );
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
    });
  },
});

export { expect };
