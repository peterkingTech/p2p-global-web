import { Fragment } from "react";

/**
 * A heading whose words rise one after another from behind a mask when it scrolls into view (ScrollFx adds .is-in).
 * Server-rendered and fully readable without JavaScript or with reduced motion; screen readers get the plain text.
 */
export default function WordRise({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span data-reveal="words" className="word-rise">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {/* the space sits between the masked words: inside an inline-block it would be dropped */}
        {words.map((word, i) => (
          <Fragment key={i}>
            <span className="word-rise__w">
              <span className="word-rise__i" style={{ "--i": i } as React.CSSProperties}>
                {word}
              </span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
    </span>
  );
}
