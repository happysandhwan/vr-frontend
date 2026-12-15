import type { CSSProperties } from "react";
import type { AnnouncementBarMessage } from "@/services/announcementBarService";

type AnnouncementBarStyle = CSSProperties & {
  "--announce-text-width": string;
  "--announce-message-count": number;
};

const FONT_SIZE_REM = 0.72;
const AVERAGE_GLYPH_WIDTH_EM = 0.6;
const LETTER_SPACING_EM = 0.16;

/** Eight-petal rangoli rosette used as the separator between messages. */
export function AnnouncementRosette() {
  return (
    <svg
      className="vt-announce__rosette"
      viewBox="-12 -12 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="currentColor">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse
            key={angle}
            cy="-5.4"
            rx="2.5"
            ry="5.6"
            transform={`rotate(${angle})`}
            opacity={angle % 90 === 0 ? 1 : 0.5}
          />
        ))}
      </g>
      <circle r="2.6" className="vt-announce__rosette-core" />
      <circle r="1.2" fill="currentColor" />
    </svg>
  );
}

function MessageGroup({
  messages,
  hidden,
}: {
  messages: AnnouncementBarMessage[];
  hidden?: boolean;
}) {
  return (
    <div className="vt-announce__group" aria-hidden={hidden || undefined}>
      {messages.map((announcement) => (
        <span className="vt-announce__item" key={announcement.id}>
          <span className="vt-announce__text">{announcement.message}</span>
          <span className="vt-announce__sep">
            <AnnouncementRosette />
          </span>
        </span>
      ))}
    </div>
  );
}

export function AnnouncementBarMarquee({
  messages,
}: {
  messages: AnnouncementBarMessage[];
}) {
  if (!messages.length) return null;

  const characterCount = messages.reduce(
    (count, announcement) => count + Array.from(announcement.message).length,
    0,
  );
  // Estimate the group width server-side so CSS can preserve the 36px/s speed.
  const textWidthRem =
    characterCount * FONT_SIZE_REM * AVERAGE_GLYPH_WIDTH_EM +
    Math.max(0, characterCount - messages.length) *
      FONT_SIZE_REM *
      LETTER_SPACING_EM;
  const style: AnnouncementBarStyle = {
    "--announce-text-width": `${textWidthRem}rem`,
    "--announce-message-count": messages.length,
  };

  return (
    <div
      className="vt-announce"
      role="region"
      aria-label="Announcement"
      style={style}
    >
      <p className="sr-only">
        {messages.map((announcement) => announcement.message).join(" ")}
      </p>
      <div className="vt-announce__viewport" aria-hidden="true">
        <div className="vt-announce__track">
          {Array.from({ length: 8 }, (_, index) => (
            <MessageGroup
              key={index}
              messages={messages}
              hidden={index > 0}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
