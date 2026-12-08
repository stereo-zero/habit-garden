// Cute 3D-Shaded Illustrated Gardener Portrait & 3D HUD Emblems (Sprout, Flame, Coin)
// Uses multi-layered solid shaded vector shapes (zero url(#id) gradient bugs across Web & Android!)
import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Polygon, Rect } from 'react-native-svg';

export function GardenerAvatar({ size = 56 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 80 80">
      {/* Soft Sky-Mint Circular Backdrop */}
      <Circle cx="40" cy="40" r="38" fill="#D9F0FF" stroke="#FFFFFF" strokeWidth="3" />
      <Path d="M8 54 C20 48, 60 48, 72 54 C66 68, 54 76, 40 76 C26 76, 14 68, 8 54 Z" fill="#C9ECC8" />

      {/* Sage-Green Overshirt + Shadow Lapels + Cream T-Shirt */}
      <Path d="M16 74 C18 57, 62 57, 64 74 Z" fill="#4E9A4D" />
      <Path d="M16 74 C18 60, 32 58, 34 74 Z" fill="#63B461" />
      <Polygon points="32,59 48,59 45,74 35,74" fill="#FFFDF5" />

      {/* Neck + Chin Shadow */}
      <Rect x="35" y="49" width="10" height="12" rx="4" fill="#E3A47B" />
      <Ellipse cx="40" cy="53" rx="5" ry="2.5" fill="#CF8D64" />

      {/* Ears */}
      <Circle cx="23.5" cy="41" r="4.5" fill="#EDB18A" />
      <Circle cx="56.5" cy="41" r="4.5" fill="#E3A47B" />

      {/* 3D-Shaded Boy Face (Base + Warm Highlight) */}
      <Rect x="24" y="23" width="32" height="31" rx="15" fill="#F4C09B" />
      <Ellipse cx="37" cy="34" rx="11" ry="9" fill="#FAD1B2" />

      {/* Rosy Cozy Cheeks */}
      <Ellipse cx="29.5" cy="44" rx="3.8" ry="2.2" fill="#F28574" opacity="0.55" />
      <Ellipse cx="50.5" cy="44" rx="3.8" ry="2.2" fill="#F28574" opacity="0.55" />

      {/* Glossy Eyes with Catchlights */}
      <Circle cx="33" cy="39.5" r="3.2" fill="#2B1910" />
      <Circle cx="32" cy="38.4" r="1.2" fill="#FFFFFF" />
      <Circle cx="47" cy="39.5" r="3.2" fill="#2B1910" />
      <Circle cx="46" cy="38.4" r="1.2" fill="#FFFFFF" />

      {/* Warm Eyebrows */}
      <Path
        d="M29.5 34.3 Q33 32.5 36.2 34.3"
        stroke="#4A2B18"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M43.8 34.3 Q47 32.5 50.5 34.3"
        stroke="#4A2B18"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />

      {/* Cheerful Smile */}
      <Path
        d="M35.2 46.5 Q40 50.5 44.8 46.5"
        stroke="#8A442B"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Sculpted Wavy Chestnut Hair + Top Highlight */}
      <Path
        d="M21.5 36 C19.5 21, 30 13.5, 42 14.5 C54 14.5, 60.5 22, 58.5 36 C56 28.5, 51 25.5, 44 26.5 C36 27.5, 27.5 25, 21.5 36 Z"
        fill="#4E2E1B"
      />
      <Path
        d="M25 24 C29 16.5, 46 15.5, 53 22.5 C46 19.5, 34 19.5, 25 24 Z"
        fill="#73472C"
      />
    </Svg>
  );
}

export function Coin3DIcon({ size = 24 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {/* 3D Amber Rim + Bright Gold Face + Shine */}
      <Circle cx="16" cy="17" r="13.5" fill="#C97D09" />
      <Circle cx="16" cy="15.5" r="13.5" fill="#F7B519" />
      <Circle cx="16" cy="15.5" r="10.2" fill="#FFD03B" stroke="#FFE98A" strokeWidth="1.4" />
      <Path
        d="M16 9.2 L17.8 13.4 L22.2 13.8 L18.8 16.8 L19.8 21.2 L16 18.9 L12.2 21.2 L13.2 16.8 L9.8 13.8 L14.2 13.4 Z"
        fill="#FFF8CC"
      />
    </Svg>
  );
}

export function Sprout3DIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <Ellipse cx="18" cy="30.5" rx="9.5" ry="3.4" fill="#8C5835" />
      <Path d="M18 29.5 L18 14.5" stroke="#479E2B" strokeWidth="3.4" strokeLinecap="round" />
      <Path d="M18 20.5 C8.5 19.5, 5.5 11, 11.8 7.8 C17 5.8, 18 14, 18 20.5 Z" fill="#72CF44" />
      <Path d="M18 18.5 C27.5 17.5, 30.5 9, 24.2 5.8 C19 3.8, 18 12, 18 18.5 Z" fill="#52B331" />
      <Circle cx="13" cy="12" r="1.6" fill="#BDF788" />
    </Svg>
  );
}

export function Flame3DIcon({ size = 28 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36">
      <G>
        <Path
          d="M18 3 C23.5 10, 29.5 14.5, 28.2 22.5 C27.2 28.8, 23 33, 18 33 C13 33, 7.8 28.8, 7.8 21.5 C7.8 15.8, 12 11.8, 13.5 9.2 C13.5 12.8, 15.6 14, 15.6 14 C14.5 9.8, 16 6, 18 3 Z"
          fill="#FF6D1F"
        />
        <Path
          d="M18.3 11 C21.8 15.5, 25 18.8, 24.2 24.2 C23.5 28.5, 21 31.2, 18 31.2 C15 31.2, 12.2 28.5, 12.2 24.2 C12.2 19.8, 15.5 15.5, 18.3 11 Z"
          fill="#FFA928"
        />
        <Path
          d="M18.4 17.5 C20.4 20.2, 22 22.2, 21.6 25.8 C21.2 28.5, 19.8 30, 18 30 C16.2 30, 14.6 28.5, 14.6 25.8 C14.6 22.8, 16.6 20.2, 18.4 17.5 Z"
          fill="#FFF08A"
        />
      </G>
    </Svg>
  );
}
