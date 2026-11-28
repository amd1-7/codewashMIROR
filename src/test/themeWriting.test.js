import { describe, it, expect, vi, afterEach } from 'vitest';
import { getWordForDifficulty } from '../utils/gameUtils';
import { SKILL_DATA, WRITING_WORD_INDEX } from '../constants/gameData';

const motsDuTheme = [
  { word: 'orc', displayName: 'Orc', length: 3, imagePath: 'assets/themes/fantasy/items/orc.webp' },
  {
    word: 'sword',
    displayName: 'Sword',
    length: 5,
    imagePath: 'assets/themes/fantasy/items/sword.webp',
  },
  {
    word: 'unicorn',
    displayName: 'Unicorn',
    length: 7,
    imagePath: 'assets/themes/fantasy/items/unicorn.webp',
  },
];

afterEach(() => vi.restoreAllMocks());

describe('jeu Writing (« crafting table ») par thème (#18)', () => {
  it('sans liste de thème : garde les mots Minecraft (caractérisation)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const mot = getWordForDifficulty(1);
    expect(WRITING_WORD_INDEX.map((w) => w.imagePath)).toContain(mot.image);
  });

  it('avec la liste du thème : prend un mot et une image du thème', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getWordForDifficulty(1, motsDuTheme)).toEqual({
      word: 'ORC',
      displayName: 'Orc',
      image: 'assets/themes/fantasy/items/orc.webp',
    });
  });

  it('respecte la longueur de la difficulté quand le thème a des mots adaptés', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getWordForDifficulty(2, motsDuTheme).word).toBe('SWORD');
  });

  it('aucun mot de la bonne longueur : prend quand même un mot du thème', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(getWordForDifficulty(5, motsDuTheme).word).toBe('ORC');
  });

  it('liste vide : retombe sur les mots par défaut', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(WRITING_WORD_INDEX.map((w) => w.imagePath)).toContain(getWordForDifficulty(1, []).image);
  });
});

describe('D-19 : noms neutres à la place des noms Minecraft', () => {
  it('aucune compétence ne garde un nom propre à Minecraft', () => {
    const noms = SKILL_DATA.map((s) => s.fantasyName).join(' ');
    for (const minecraft of ['Enchanting', 'Redstone', 'Crafting Table', 'Chest']) {
      expect(noms).not.toContain(minecraft);
    }
  });
});
