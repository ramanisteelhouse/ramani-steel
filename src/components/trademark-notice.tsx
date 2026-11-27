import { Notice } from "@/components/ui";
import { SITE } from "@/lib/site";

/**
 * The trademark attribution shown on a product or family page, naming every
 * registered mark that page uses and its owner, with the independence statement.
 *
 * "HASTELLOY® and HAYNES® are registered trademarks of Haynes International, Inc."
 * is the form for Hastelloy: both marks are the owner's, and the page says so.
 */
export function TrademarkNotice({ marks, owner }: { marks: string[]; owner: string }) {
  const named =
    marks.length > 1
      ? `${marks.slice(0, -1).join(", ")} and ${marks[marks.length - 1]} are registered trademarks`
      : `${marks[0]} is a registered trademark`;

  return (
    <Notice tone="warning">
      {named} of {owner}. {SITE.name} is an independent stockholder and is not
      affiliated with, endorsed by or sponsored by the trademark owner. The grade name
      identifies the material specification supplied.
    </Notice>
  );
}
