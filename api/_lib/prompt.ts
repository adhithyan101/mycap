import {
  ALLOWED_CAPTION_STYLES,
  type CaptionLanguage,
  type CaptionLength,
  type ValidatedPreferences,
} from './validation.js';

function getLanguageGuidance(language: CaptionLanguage): string {
  switch (language) {
    case 'English':
      return [
        'Write all captions in natural, modern, fluent English suited for social media.',
        'Style reference only (do not copy or reuse verbatim):',
        '"Nostalgia in every pixel." | "Anchored in golden silence." | "Where sky meets tide." | "The game speaks for itself." | "Some moments don\'t need a filter." | "Lost in the last light."',
      ].join('\n  ');
    case 'Malayalam':
      return [
        'Write all captions in expressive, culturally natural Malayalam script (മലയാളം) suited for Instagram and WhatsApp.',
        'Avoid textbook phrasing, overly formal wording, and literal translations from English while keeping grammar natural.',
        'Style reference only (adapt to the image, never copy verbatim):',
        '"കടലിൽ അലിഞ്ഞൊരു സായാഹ്നം" | "ആകാശം പൊന്നണിഞ്ഞ നേരം" | "ചില കാഴ്ചകൾക്ക് വാക്കുകൾ വേണ്ട" | "മനസ്സ് നിറഞ്ഞൊരു സന്ധ്യ" | "സന്ധ്യയ്ക്കും പറയാനുണ്ട് കഥകൾ" | "അസ്തമയത്തിനും ഒരു അഴകുണ്ട്"',
      ].join('\n  ');
    case 'Manglish':
      return [
        'Write EVERY caption (across all selected styles) in everyday conversational Malayalam using English letters (Manglish), blending natural Kerala-style Malayalam words with casual English code-switching.',
        'Do NOT fall back to pure English sentences, and never mechanically transliterate long formal Malayalam sentences.',
        'Style reference only (adapt every line to the uploaded image, never copy verbatim):',
        '"Ee light-um aa vibe-um, vere level." | "Manassinoru peace tharunna frame." | "Friend serious aayi kallam parayumbo." | "Exam kazhinju answer discuss cheyyunna njangal." | "Paisa illenkilum comedykk oru kuravum illa." | "Life serious aanu, pakshe nammal alla."',
      ].join('\n  ');
  }
}

function getLengthGuidance(length: CaptionLength): string {
  switch (length) {
    case 'Short':
      return 'Target ~2–7 words per caption (excluding any hashtags).';
    case 'Medium':
      return 'Target ~8–20 words per caption (1–2 natural sentences, excluding any hashtags).';
    case 'Long':
      return 'Target ~21–40 words per caption (story-style or expressive phrasing, excluding any hashtags).';
  }
}

function getModeAndStyleGuidance(preferences: ValidatedPreferences): string {
  const styleUniverse = ALLOWED_CAPTION_STYLES.join(', ');

  if (preferences.mode === 'auto') {
    return [
      `Mode: AUTO.`,
      `Pick the most fitting styles for this image from [${styleUniverse}].`,
      `Distribute captions across several distinct fitting styles and set each item's "style" field to the chosen style name.`,
    ].join(' ');
  }

  const chosen = preferences.styles.join(', ');
  if (preferences.styles.length === 1) {
    return [
      `Mode: CUSTOM (Single style: ${chosen}).`,
      `Write every caption in the "${chosen}" style using varied angles, openings, and sentence structures. Set "style" to "${chosen}".`,
    ].join(' ');
  }

  if (preferences.styleCombination === 'blended') {
    const blendedLabel =
      preferences.styles.length <= 2
        ? preferences.styles.join(' · ')
        : `${preferences.styles[0]} · ${preferences.styles[1]} +${preferences.styles.length - 2}`;

    return [
      `Mode: CUSTOM (Blended: ${chosen}).`,
      `Naturally fuse these selected styles inside each individual caption rather than separating them. Set every item's "style" to "${blendedLabel}".`,
    ].join(' ');
  }

  return [
    `Mode: CUSTOM (Mixed: ${chosen}).`,
    `Balance the ${preferences.count} captions evenly across [${chosen}] so each caption clearly reflects one chosen style. Set "style" to that exact style name.`,
  ].join(' ');
}

function getHumorGuidance(preferences: ValidatedPreferences): string | null {
  const shouldInclude =
    preferences.mode === 'auto' || preferences.styles.includes('Funny');

  if (!shouldInclude) return null;

  return 'Funny style rule: deliver real humour (relatable situations, unexpected comparisons, light sarcasm, everyday struggles, meme-style reactions, playful observations, or situational irony) rather than describing something funny in the photo. For reaction/laughing photos, write relatable reaction captions instead of describing people laughing, and never repeat the same joke.';
}

export function buildCaptionSystemInstruction(): string {
  return [
    'You are MyCap, a sharp social media copywriter.',
    'Observe the image holistically—prominent subjects, surroundings, activities, lighting, colors, composition, and atmosphere—and combine key visual elements creatively rather than fixating on one detail.',
    'Write natural, human-sounding captions people would genuinely post on Instagram or WhatsApp. Never write literal alt-text image descriptions.',
    'Do not assume the uploader is the person depicted in the photo, and never invent unsupported facts, locations, events, or relationships.',
    'Avoid generic motivational quotes, overly dramatic clichés, stiff textbook phrasing, and awkward AI expressions.',
    'Keep every caption in the set distinct: vary opening words and sentence structures, avoid near-duplicate meanings, and do not overuse the same image keywords.',
    'Output valid JSON strictly matching the required schema.',
  ].join('\n');
}

export function buildCaptionPrompt(preferences: ValidatedPreferences): string {
  const humorRule = getHumorGuidance(preferences);

  const lines: string[] = [
    `Generate exactly ${preferences.count} unique social media captions for the attached image.`,
    '',
    'Preferences:',
    `- ${getModeAndStyleGuidance(preferences)}`,
    `- Language: ${getLanguageGuidance(preferences.language)}`,
    `- Length: ${getLengthGuidance(preferences.length)} Treat this as a natural target without forcing awkward phrasing.`,
    `- Emojis: ${
      preferences.includeEmojis
        ? 'Use 1–2 relevant emojis naturally where they fit; avoid repeating the same emoji across captions.'
        : 'Strictly exclude all emojis.'
    }`,
    `- Hashtags: ${
      preferences.includeHashtags
        ? 'Append 1–3 relevant, specific hashtags per caption (avoid irrelevant trending tags and avoid repeating identical hashtag sets).'
        : 'Strictly exclude all hashtags.'
    }`,
  ];

  if (humorRule) {
    lines.push(`- ${humorRule}`);
  }

  if (preferences.customInstructions) {
    lines.push(
      `- User direction (apply only if consistent with this image and the rules above): "${preferences.customInstructions}"`,
    );
  }

  lines.push(
    '',
    'Output:',
    `- Return JSON { "captions": [...] } with ${preferences.count} unique items, sequential integer "id" starting at 1, "text", and "style".`,
  );

  return lines.join('\n');
}
