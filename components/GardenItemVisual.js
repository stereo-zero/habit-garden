// Crisp Vector Artwork Preview for Every Garden Plant, Tree & Decoration
// Used in Reward Cards, Unlock Modals, Dashboard Previews, and 2.5D Isometric Island Tiles
import React from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';

export default function GardenItemVisual({ itemId, size = 56, locked = false }) {
  const opacity = locked ? 0.38 : 1;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" style={{ opacity }}>
      {/* Soft ground shadow */}
      <Ellipse cx="32" cy="54" rx="18" ry="5.5" fill="rgba(36,75,54,0.16)" />

      {itemId === 'starter_meadow' && (
        <G>
          <Ellipse cx="32" cy="50" rx="18" ry="7" fill="#77B86C" />
          <Circle cx="24" cy="45" r="4.5" fill="#4C9A4A" />
          <Circle cx="29" cy="43" r="4.5" fill="#5CB257" />
          <Circle cx="26.5" cy="40" r="4.2" fill="#6AC462" />
          <Circle cx="38" cy="46" r="4" fill="#4C9A4A" />
          <Circle cx="42" cy="44" r="4" fill="#6AC462" />
          <Circle cx="34" cy="49" r="3" fill="#9AE087" />
          <Circle cx="22" cy="49" r="2.2" fill="#F8E16C" />
          <Circle cx="40" cy="49" r="2.2" fill="#FFF7D6" />
        </G>
      )}

      {itemId === 'starter_seed' && (
        <G>
          <Ellipse cx="32" cy="51" rx="14" ry="5" fill="#8C6548" />
          <Path
            d="M32 50 C32 41, 32 35, 32 29"
            stroke="#59A84A"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <Path d="M32 34 C23 33, 19 25, 25 22 C30 20, 32 28, 32 34 Z" fill="#76C859" />
          <Path d="M32 31 C41 30, 45 22, 39 19 C34 17, 32 25, 32 31 Z" fill="#58B046" />
        </G>
      )}

      {itemId === 'small_plant' && (
        <G>
          {/* Terracotta pot */}
          <Polygon points="22,42 42,42 39,54 25,54" fill="#C47751" />
          <Rect x="20" y="39" width="24" height="4.5" rx="2" fill="#D48862" />
          {/* Lush fern fronds */}
          <Path d="M32 40 C26 30, 16 26, 15 19 C23 18, 30 25, 32 40 Z" fill="#3E9158" />
          <Path d="M32 40 C38 30, 48 26, 49 19 C41 18, 34 25, 32 40 Z" fill="#2F7A47" />
          <Path d="M32 40 C29 26, 26 16, 32 11 C38 16, 35 26, 32 40 Z" fill="#55AE6E" />
          <Path d="M32 40 C22 35, 13 34, 12 28 C19 27, 27 32, 32 40 Z" fill="#63BD7B" />
          <Path d="M32 40 C42 35, 51 34, 52 28 C45 27, 37 32, 32 40 Z" fill="#489E63" />
        </G>
      )}

      {itemId === 'sunlit_flower' && (
        <G>
          <Path d="M25 52 C25 42, 23 34, 22 26" stroke="#4D9B52" strokeWidth="3" strokeLinecap="round" />
          <Path d="M39 52 C39 43, 41 36, 42 29" stroke="#3F8744" strokeWidth="3" strokeLinecap="round" />
          <Path d="M32 52 L32 20" stroke="#58AB5D" strokeWidth="3.2" strokeLinecap="round" />
          {/* Center Daisy */}
          {[0, 60, 120, 180, 240, 300].map((ang) => {
            const rad = (ang * Math.PI) / 180;
            const cx = 32 + Math.cos(rad) * 6.5;
            const cy = 19 + Math.sin(rad) * 6.5;
            return <Circle key={ang} cx={cx} cy={cy} r="4.2" fill="#FFFDF5" />;
          })}
          <Circle cx="32" cy="19" r="4.5" fill="#F0B429" />
          {/* Left Daisy */}
          <Circle cx="21" cy="26" r="6" fill="#FFF8E1" />
          <Circle cx="21" cy="26" r="3" fill="#E89E1E" />
          {/* Right Daisy */}
          <Circle cx="42" cy="29" r="5.5" fill="#FFF8E1" />
          <Circle cx="42" cy="29" r="2.8" fill="#E89E1E" />
        </G>
      )}

      {itemId === 'watering_can' && (
        <G>
          <Path
            d="M19 32 C12 32, 11 45, 19 46"
            stroke="#A8653F"
            strokeWidth="3.5"
            fill="none"
          />
          <Rect x="19" y="29" width="22" height="21" rx="4" fill="#C97E53" />
          <Path d="M41 42 L53 28 L55 31 L41 47 Z" fill="#B56E45" />
          <Ellipse cx="54.5" cy="28.5" rx="3" ry="4.5" fill="#E09A6F" />
          <Path d="M23 29 C23 21, 37 21, 37 29" stroke="#A8653F" strokeWidth="3.2" fill="none" />
          <Circle cx="30" cy="39" r="3.5" fill="#E8B594" />
        </G>
      )}

      {itemId === 'garden_stone' && (
        <G>
          <Ellipse cx="24" cy="46" rx="12" ry="7.5" fill="#8D988E" />
          <Ellipse cx="23" cy="44" rx="9" ry="5" fill="#A6B2A7" />
          <Ellipse cx="40" cy="49" rx="10" ry="6" fill="#788379" />
          <Ellipse cx="39" cy="47.5" rx="7.5" ry="4" fill="#95A196" />
          <Ellipse cx="33" cy="39" rx="8" ry="5" fill="#9AA69B" />
          {/* Moss patches */}
          <Ellipse cx="19" cy="45" rx="4" ry="2.2" fill="#63A355" />
          <Ellipse cx="37" cy="49" rx="3.5" ry="1.8" fill="#63A355" />
        </G>
      )}

      {itemId === 'small_tree' && (
        <G>
          <Rect x="28.5" y="34" width="7" height="19" rx="2" fill="#8C6246" />
          <Circle cx="23" cy="29" r="10" fill="#2E7447" />
          <Circle cx="41" cy="29" r="10" fill="#27633D" />
          <Circle cx="32" cy="20" r="12.5" fill="#3B8C57" />
          <Circle cx="29" cy="17" r="7" fill="#52A86F" />
        </G>
      )}

      {itemId === 'mushroom_ring' && (
        <G>
          {/* Big mushroom */}
          <Rect x="28" y="34" width="8" height="17" rx="3.5" fill="#F4EDE0" />
          <Path d="M17 36 C17 21, 47 21, 47 36 Z" fill="#D95443" />
          <Circle cx="26" cy="29" r="2.8" fill="#FFF8EE" />
          <Circle cx="35" cy="26" r="2.2" fill="#FFF8EE" />
          <Circle cx="39" cy="32" r="2.5" fill="#FFF8EE" />
          {/* Little side mushroom */}
          <Rect x="16" y="43" width="4.5" height="9" rx="2" fill="#EFE7D8" />
          <Path d="M11 44 C11 36, 25 36, 25 44 Z" fill="#E36856" />
          <Circle cx="18" cy="40" r="1.5" fill="#FFF8EE" />
        </G>
      )}

      {itemId === 'stone_lantern' && (
        <G>
          <Rect x="23" y="48" width="18" height="5" rx="2" fill="#7D857F" />
          <Rect x="28" y="36" width="8" height="13" fill="#929B94" />
          <Rect x="24" y="23" width="16" height="13" rx="2" fill="#868F88" />
          <Rect x="27.5" y="26" width="9" height="7.5" rx="1.5" fill="#FFCF56" />
          <Polygon points="18,24 32,13 46,24" fill="#6F7871" />
          <Circle cx="32" cy="12" r="2.8" fill="#868F88" />
        </G>
      )}

      {itemId === 'lavender_bush' && (
        <G>
          <Ellipse cx="32" cy="48" rx="15" ry="6" fill="#4D8A55" />
          {[20, 26, 32, 38, 44].map((x, idx) => (
            <G key={x}>
              <Line
                x1={32 + (x - 32) * 0.5}
                y1="48"
                x2={x}
                y2={18 + (idx % 2) * 4}
                stroke="#53945B"
                strokeWidth="2.4"
              />
              <Ellipse cx={x} cy={22 + (idx % 2) * 3} rx="3.4" ry="7.5" fill="#8C6BC4" />
              <Ellipse cx={x} cy={19 + (idx % 2) * 3} rx="2.4" ry="4.5" fill="#AB8CE0" />
            </G>
          ))}
        </G>
      )}

      {itemId === 'koi_pond' && (
        <G>
          <Ellipse cx="32" cy="44" rx="21" ry="11" fill="#8A948B" />
          <Ellipse cx="32" cy="44" rx="18" ry="8.8" fill="#4FA8C9" />
          <Ellipse cx="29" cy="42" rx="11" ry="4.5" fill="#73C5E3" opacity="0.55" />
          {/* Lily pad + lotus */}
          <Ellipse cx="38" cy="45" rx="5.5" ry="3.2" fill="#4FA358" />
          <Circle cx="38" cy="43.5" r="2.4" fill="#F7A1B5" />
          {/* Little orange koi */}
          <Ellipse cx="25" cy="45" rx="3.8" ry="1.8" fill="#F07B3F" />
        </G>
      )}

      {itemId === 'wooden_bench' && (
        <G>
          <Rect x="16" y="25" width="32" height="5" rx="1.8" fill="#B58963" />
          <Rect x="16" y="32" width="32" height="5" rx="1.8" fill="#A67B56" />
          <Rect x="14" y="39" width="36" height="4.5" rx="2" fill="#C49770" />
          <Rect x="18" y="43" width="4" height="10" rx="1.5" fill="#7D583B" />
          <Rect x="42" y="43" width="4" height="10" rx="1.5" fill="#7D583B" />
        </G>
      )}

      {itemId === 'golden_blossom_tree' && (
        <G>
          <Path
            d="M29 53 C29 42, 30 36, 27 29 L37 29 C34 36, 35 42, 35 53 Z"
            fill="#7A523A"
          />
          <Circle cx="21" cy="27" r="10.5" fill="#F28FA0" />
          <Circle cx="43" cy="27" r="10.5" fill="#E57A8D" />
          <Circle cx="32" cy="18" r="13" fill="#F9A8B6" />
          <Circle cx="28" cy="16" r="7" fill="#FFD1DA" />
          <Circle cx="37" cy="22" r="4" fill="#FFE6A3" />
          <Circle cx="22" cy="24" r="3" fill="#FFE6A3" />
        </G>
      )}
    </Svg>
  );
}
