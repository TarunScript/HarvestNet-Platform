"use client";

import React from "react";

export type MascotExpression =
  | "happy"
  | "waving"
  | "guiding"
  | "pointing"
  | "thinking"
  | "celebrating";

interface FarmMascotProps {
  expression?: MascotExpression;
  size?: number;
  speechText?: string;
  speechPosition?: "top" | "bottom" | "right" | "left";
  className?: string;
  onClick?: () => void;
}

export default function FarmMascot({
  expression = "happy",
  size = 64,
  speechText,
  speechPosition = "right",
  className = "",
  onClick,
}: FarmMascotProps) {
  // SVG proportions based on 100x100 viewport
  return (
    <div className={`farm-mascot-wrapper ${speechPosition} ${className}`} onClick={onClick}>
      {/* Speech Bubble (if text provided) */}
      {speechText && (
        <div className={`mascot-speech-bubble pos-${speechPosition}`}>
          <p className="mascot-speech-text">{speechText}</p>
          <div className="mascot-speech-tail" />
        </div>
      )}

      {/* 2D Vector Botanical Sprout Mascot SVG */}
      <div
        className="farm-mascot-avatar"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`mascot-svg expr-${expression}`}
        >
          {/* Subtle Ambient Shadow */}
          <ellipse
            cx="50"
            cy="92"
            rx="24"
            ry="5"
            fill="rgba(0, 0, 0, 0.08)"
          />

          {/* Sprout Body (Friendly Rounded Seedling Pear Shape) */}
          <path
            d="M32 76C32 58 38 48 50 48C62 48 68 58 68 76C68 85 60 90 50 90C40 90 32 85 32 76Z"
            fill="#48BB78"
            stroke="#22543D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Soft Belly Highlight */}
          <path
            d="M38 74C38 62 43 54 50 54C57 54 62 62 62 74C62 82 56 86 50 86C44 86 38 82 38 74Z"
            fill="#68D391"
            opacity="0.85"
          />

          {/* Sprout Twin Crown Leaves (Botanical Leaf Sprigs) */}
          {/* Left Leaf */}
          <path
            d="M50 48C42 42 33 40 24 45C22 36 29 27 42 30C47 31 49 40 50 48Z"
            fill="#38A169"
            stroke="#22543D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Right Leaf */}
          <path
            d="M50 48C58 42 67 40 76 45C78 36 71 27 58 30C53 31 51 40 50 48Z"
            fill="#48BB78"
            stroke="#22543D"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Center Leaf Rib */}
          <path
            d="M50 48C49 38 48 30 50 24"
            stroke="#22543D"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Rosy Cheeks */}
          <circle cx="41" cy="71" r="3.5" fill="#F6AD55" opacity="0.65" />
          <circle cx="59" cy="71" r="3.5" fill="#F6AD55" opacity="0.65" />

          {/* Friendly Eyes */}
          {expression === "celebrating" ? (
            <>
              {/* Joyful Closed Curved Eyes ^ ^ */}
              <path
                d="M40 65Q43 61 46 65"
                stroke="#1A202C"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M54 65Q57 61 60 65"
                stroke="#1A202C"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </>
          ) : expression === "waving" ? (
            <>
              {/* Wink left, open right */}
              <circle cx="43" cy="65" r="3" fill="#1A202C" />
              <circle cx="44" cy="64" r="1" fill="#FFFFFF" />
              <path
                d="M54 65Q57 62 60 65"
                stroke="#1A202C"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              {/* Big Clean Friendly Open Eyes */}
              <circle cx="43" cy="65" r="3" fill="#1A202C" />
              <circle cx="44.2" cy="64" r="1.1" fill="#FFFFFF" />

              <circle cx="57" cy="65" r="3" fill="#1A202C" />
              <circle cx="58.2" cy="64" r="1.1" fill="#FFFFFF" />
            </>
          )}

          {/* Expressive Mouth */}
          {expression === "celebrating" || expression === "happy" ? (
            <path
              d="M46 72Q50 78 54 72"
              stroke="#1A202C"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="#E53E3E"
            />
          ) : expression === "thinking" ? (
            <path
              d="M47 73Q51 72 54 74"
              stroke="#1A202C"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M47 72Q50 76 53 72"
              stroke="#1A202C"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          )}

          {/* Hands / Gestures */}
          {expression === "waving" ? (
            <>
              {/* Left Hand at side */}
              <path
                d="M32 74Q27 76 28 80"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Right Hand Waving Up */}
              <path
                d="M68 74Q75 66 76 56"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Little wave sparkle */}
              <path
                d="M80 50L82 46M84 52L88 52M82 56L85 58"
                stroke="#ECC94B"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </>
          ) : expression === "guiding" || expression === "pointing" ? (
            <>
              {/* Left Hand Pointing Forward */}
              <path
                d="M32 74Q22 72 16 70"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Right Hand at side */}
              <path
                d="M68 74Q72 78 70 82"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </>
          ) : expression === "celebrating" ? (
            <>
              {/* Both Hands in Air */}
              <path
                d="M32 72Q22 62 20 52"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M68 72Q78 62 80 52"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Confetti / Sparkle */}
              <circle cx="16" cy="42" r="2" fill="#ECC94B" />
              <circle cx="84" cy="42" r="2" fill="#4299E1" />
              <circle cx="50" cy="16" r="2.2" fill="#ED64A6" />
            </>
          ) : (
            <>
              {/* Rested Gentle Hands */}
              <path
                d="M33 75Q28 78 30 82"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M67 75Q72 78 70 82"
                stroke="#22543D"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
