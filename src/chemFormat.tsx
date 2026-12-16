import React from 'react';

/**
 * Matches standalone or compound LTR chemical formulas, ions, equations,
 * and mathematical pH expressions (e.g., "HCl + NaOH → NaCl + H₂O",
 * "pH = −log₁₀[H₃O⁺]", "CₐVₐ = CᵦVᵦ", "NH₃(aq)", "[H₃O⁺] = [OH⁻]")
 * so they always render strictly Left-to-Right inside Arabic RTL text.
 */
const CHEM_ATOM =
  '(?:\\[[A-Za-z0-9₀-₉⁺⁻ₐᵦᵥ()]+\\]|[A-Za-z][A-Za-z0-9₀-₉⁺⁻ₐᵦᵥ]*(?:\\([a-z]{1,3}\\))?|−?\\d+(?:\\.\\d+)?(?:×10[⁻⁰-⁹]+)?)';
const CHEM_OP = '(?:\\s*(?:→|⇌|\\+|−|=|≈|<|>|≤|≥|×|÷|/|–)\\s*)';
const CHEM_EXPR_REGEX = new RegExp(
  `(?:(?:\\[[A-Za-z0-9₀-₉⁺⁻]+\\]|[A-Za-z][A-Za-z0-9₀-₉⁺⁻ₐᵦᵥ]*(?:\\([^)]+\\))?|(?:−|-)log(?:₁₀|10)?(?:\\([^)]+\\)|\\[[A-Za-z0-9₀-₉⁺⁻]+\\])?|(?:[A-Za-z]\\()?${CHEM_ATOM}(?:\\))?)(?:${CHEM_OP}${CHEM_ATOM})+|(?:\\[[A-Za-z0-9₀-₉⁺⁻]+\\]|[A-Z][A-Za-z0-9]*(?:[₀-₉⁺⁻ₐᵦᵥ]+[A-Za-z0-9₀-₉⁺⁻ₐᵦᵥ]*|[⁺⁻])+|(?:HCl|NaOH|NaCl|KOH|KCl|HNO₃|KNO₃|NaNO₃|H₂O|H₃O⁺|NH₃|NH₄⁺|BF₃|CO₂|SO₂|NOₓ|CH₃COOH|NaHCO₃|H₂SO₄|H₂CO₃|pH|pOH|Kw|Kᵥ|DOK\\s*\\d+)(?:\\([a-z]{1,3}\\))?|10[⁻⁰-⁹]+))`,
  'g',
);

export function ChemText({ text }: { text: string }): React.ReactElement {
  if (!text) return <></>;
  const hasArabic = /[\u0600-\u06FF]/.test(text);
  const hasFormulaSignal = /[→⇌₀-₉⁺⁻ₐᵦ]|[A-Za-z]/.test(text);
  if (!hasArabic || !hasFormulaSignal) {
    return <>{text}</>;
  }

  const nodes: React.ReactNode[] = [];
  let lastIdx = 0;
  CHEM_EXPR_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = CHEM_EXPR_REGEX.exec(text)) !== null) {
    const token = match[0];
    // Skip pure single plain numbers or trivial 1-letter words unless part of a formula
    if (/^\d+(?:\.\d+)?$/.test(token.trim())) {
      continue;
    }
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    nodes.push(
      <bdi key={`${match.index}-${token}`} dir="ltr" className="chem-ltr">
        {token}
      </bdi>,
    );
    lastIdx = match.index + token.length;
  }

  if (lastIdx === 0) return <>{text}</>;
  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return <>{nodes}</>;
}
