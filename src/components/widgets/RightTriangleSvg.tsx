import React from 'react';
import type { ShortSolveSpec } from '../../engine/math/genM01toM12';

type RightTriangleSpec = NonNullable<ShortSolveSpec['rightTriangle']>;

/**
 * Geometrically exact Right-Triangle SVG renderer:
 * - Draws true Opp : Adj proportions so angles match their real trigonometric measures!
 * - Never hardcodes 30° on a 7-24-25 or 3-4-5 triangle.
 * - Clean right-angle square, true angle arc computed via atan2(oppPx, adjPx), and non-overlapping labels.
 */
export const RightTriangleSvg: React.FC<{ diagram: RightTriangleSpec; className?: string }> = ({
  diagram,
  className = 'w-full max-h-[190px] rounded-lg bg-[#0B1221] border border-slate-700/80',
}) => {
  const W = 320;
  const H = 185;

  // Determine true Opp (vertical leg) and Adj (horizontal leg) proportions
  const rawOpp =
    diagram.oppLen && diagram.oppLen > 0
      ? diagram.oppLen
      : Math.tan((diagram.angleDeg * Math.PI) / 180);
  const rawAdj = diagram.adjLen && diagram.adjLen > 0 ? diagram.adjLen : 1;

  // Fit inside box with generous padding for labels on all 3 sides & vertices
  const maxW = 190;
  const maxH = 112;
  const scale = Math.min(maxW / rawAdj, maxH / rawOpp);
  const adjPx = Math.max(44, rawAdj * scale);
  const oppPx = Math.max(44, rawOpp * scale);

  // Center the triangle horizontally inside [72, 268], baseline at y = 148
  const baseY = 148;
  const leftX = Math.round((W - adjPx) / 2);
  const rightX = Math.round(leftX + adjPx);
  const topY = Math.round(baseY - oppPx);

  // Right angle at bottom-left (leftX, baseY); acute angle at bottom-right (rightX, baseY)
  const vTop = { x: leftX, y: topY };
  const vRight = { x: leftX, y: baseY };
  const vAcute = { x: rightX, y: baseY };

  const actualAngleRad = Math.atan2(oppPx, adjPx);
  const arcR = Math.min(34, Math.max(18, Math.round(Math.min(adjPx, oppPx) * 0.34)));
  const arcStartX = vAcute.x - arcR;
  const arcStartY = vAcute.y;
  const arcEndX = vAcute.x - arcR * Math.cos(actualAngleRad);
  const arcEndY = vAcute.y - arcR * Math.sin(actualAngleRad);

  // Angle label positioned along angle bisector inside the acute angle
  const halfAng = actualAngleRad / 2;
  const angLblR = arcR + (actualAngleRad < 0.45 ? 24 : 16);
  const angLblX = vAcute.x - angLblR * Math.cos(halfAng);
  const angLblY = vAcute.y - angLblR * Math.sin(halfAng) + 3;

  // Hypotenuse midpoint + outward normal (up-right)
  const hypMidX = (vTop.x + vAcute.x) / 2;
  const hypMidY = (vTop.y + vAcute.y) / 2;
  const hypDx = vAcute.x - vTop.x;
  const hypDy = vAcute.y - vTop.y;
  const hypLenPx = Math.hypot(hypDx, hypDy) || 1;
  // Outward normal pointing up-right: (hypDy / hypLen, -hypDx / hypLen)
  const hypLblX = hypMidX + (hypDy / hypLenPx) * 18;
  const hypLblY = hypMidY - (hypDx / hypLenPx) * 18;

  const sq = Math.min(14, Math.max(9, Math.round(Math.min(adjPx, oppPx) * 0.16)));

  const oppText =
    diagram.oppLabel ?? (diagram.knownSideRole === 'opp' ? diagram.knownSideLabel : '');
  const hypText =
    diagram.hypLabel ??
    (diagram.unknownSideRole === 'hyp'
      ? 'x cm'
      : diagram.exactLatex.replace(/\\text\{([^}]*)\}/g, '$1'));
  const adjText =
    diagram.adjLabel ?? (diagram.unknownSideRole === 'adj' ? 'EF = ?' : '');

  const showAngle = diagram.showAngleValue !== false;
  const [vTopLbl, vRightLbl, vAcuteLbl] = diagram.vertices ?? ['', '', ''];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={className}
      role="img"
      aria-label={`Right triangle diagram with angle ${diagram.angleDeg} degrees`}
    >
      {/* Triangle Fill & Edges */}
      <polygon
        points={`${vRight.x},${vRight.y} ${vAcute.x},${vAcute.y} ${vTop.x},${vTop.y}`}
        fill="rgba(56, 189, 248, 0.08)"
        stroke="#38BDF8"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Exact 90° Right Angle Square */}
      <polyline
        points={`${vRight.x},${vRight.y - sq} ${vRight.x + sq},${vRight.y - sq} ${vRight.x + sq},${vRight.y}`}
        fill="none"
        stroke="#10B981"
        strokeWidth="1.8"
      />

      {/* Exact Acute Angle Arc */}
      <path
        d={`M ${arcStartX.toFixed(1)} ${arcStartY.toFixed(1)} A ${arcR} ${arcR} 0 0 1 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2"
      />

      {showAngle && (
        <text
          x={angLblX.toFixed(1)}
          y={angLblY.toFixed(1)}
          fill="#F59E0B"
          fontSize="12"
          fontWeight="700"
          textAnchor="middle"
          className="font-mono-num"
        >
          {diagram.angleDeg}°
        </text>
      )}

      {/* Optional Vertex Labels (e.g., D, E, F) */}
      {vTopLbl && (
        <text x={vTop.x - 10} y={vTop.y - 6} fill="#F8FAFC" fontSize="12.5" fontWeight="700" textAnchor="middle">
          {vTopLbl}
        </text>
      )}
      {vRightLbl && (
        <text x={vRight.x - 12} y={vRight.y + 14} fill="#10B981" fontSize="12.5" fontWeight="700" textAnchor="middle">
          {vRightLbl}
        </text>
      )}
      {vAcuteLbl && (
        <text x={vAcute.x + 12} y={vAcute.y + 14} fill="#F59E0B" fontSize="12.5" fontWeight="700" textAnchor="middle">
          {vAcuteLbl}
        </text>
      )}

      {/* Side Labels */}
      {oppText && (
        <text
          x={vRight.x - 10}
          y={(vTop.y + vRight.y) / 2 + 4}
          fill="#7DD3FC"
          fontSize="11.5"
          fontWeight="700"
          textAnchor="end"
          className="font-mono-num"
        >
          {oppText}
        </text>
      )}
      {hypText && (
        <text
          x={hypLblX.toFixed(1)}
          y={hypLblY.toFixed(1)}
          fill="#E2E8F0"
          fontSize="12"
          fontWeight="700"
          textAnchor="start"
          className="font-mono-num"
        >
          {hypText}
        </text>
      )}
      {adjText && (
        <text
          x={(vRight.x + vAcute.x) / 2}
          y={baseY + 20}
          fill="#94A3B8"
          fontSize="11.5"
          fontWeight="700"
          textAnchor="middle"
          className="font-mono-num"
        >
          {adjText}
        </text>
      )}
    </svg>
  );
};
