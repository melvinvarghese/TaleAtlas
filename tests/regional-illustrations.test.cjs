const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const root = path.resolve(__dirname, '..');
const quotas = { 'South Asia': 20, 'East Asia': 20, Europe: 20 };
const approvedAdditionalIllustrations = [
  'the-dragon-princess', 'the-frog-princess', 'the-evil-eye-of-sani',
  'the-ghost-brahman',
  'pride-goeth-before-a-fall', 'the-broken-pot', 'the-tiger-the-brahman-and-the-jackal', 'a-lesson-for-kings',
  'how-the-wicked-sons-were-duped', 'the-indigent-brahman', 'the-bears-bad-bargain', 'the-jackal-and-the-iguana',
  'the-sandy-road', 'the-story-of-chullaka-the-treasurer', 'the-measure-of-rice', 'the-banyan-deer',
  'the-greedy-antelope', 'the-wily-antelope', 'the-dog-who-turned-preacher', 'the-elephant-and-the-dog',
  'the-bull-who-won-the-bet', 'the-holy-quail', 'the-partridge-monkey-and-elephant', 'nanda-on-the-buried-gold',
  'the-speaking-horse', 'concerning-a-man-and-two-yakas', 'the-jackal-and-the-turtle', 'the-grateful-jackal', 'how-gourds-were-put-in-small-mouthed-pots',
  'the-story-of-the-two-liars', 'the-frightened-yaka', 'how-the-sun-the-moon-and-the-wind-went-out-to-dinner', 'how-the-cat-came-to-live-with-man', 'the-lost-book',
  'the-merchant-of-seri', 'the-girl-monkey-and-the-string-of-pearls', 'the-three-fishes', 'the-red-bud-tree', 'the-hawks-and-their-friends',
  'munachar-and-manachar', 'king-otoole-and-his-goose',
  'salmon-of-knowledge-fionn', 'the-brewery-of-eggshells',
  'how-we-got-the-name-spider-tales', 'the-squirrel-and-the-spider',
  'the-leopard-and-the-ram', 'to-lose-an-elephant-for-the-sake-of-a-wren',
  'farmer-mybrow-and-the-fairies', 'affair-of-the-hippopotamus-and-the-tortoise',
  'how-the-tortoise-overcame-the-elephant-and-the-hippopotamus',
  'the-story-of-the-fairy-bee', 'the-story-of-the-hippos', 'the-hare-and-the-lion-zanzibar',
  'the-lion-the-hyena-and-the-rabbit-zanzibar', 'the-blacksmith-and-the-blackbirds',
  'man-and-turtle-angola', 'elephant-and-frog-angola', 'jackal-and-hare-angola',
  'squirrel-and-the-kingship', 'dog-and-the-kingship', 'dog-and-jackal-angola',
  'the-story-of-the-frog-uganda', 'hare-earned-cow-and-chieftainship',
  'the-man-who-knew-too-much', 'the-caterpillar-and-the-wild-animals',
  'how-the-turtle-outwitted-the-pig', 'cunning-rabbit-and-his-well',
  'the-lion-the-hyena-and-the-fox', 'the-elephant-and-the-rabbit-zanzibar',
  'the-little-iron-house', 'the-past-and-the-future',
  'morning-sunrise', 'the-story-of-the-animals-and-the-fruit',
  'the-story-of-the-fairy-foxes', 'the-story-of-the-two-friends-uganda',
  'the-cheats-of-kijongo', 'the-lioness-and-the-antelope',
  'charcoal-burner-and-fuller', 'boy-hunting-locusts',
  'fisherman-piping', 'pomegranate-apple-tree-bramble',
  'dog-in-the-manger', 'oxen-and-axle-trees',
  'boasting-traveler', 'boy-and-filberts',
  'how-the-moon-became-beautiful', 'the-fox-and-the-tiger', 'the-fox-and-the-raven',
  'the-spirit-of-the-wu-lian-mountain', 'the-little-hunting-dog', 'the-miserly-farmer',
  'the-wind-the-clouds-and-the-snow', 'the-fish-and-the-flowers',
  'the-hen-the-cat-and-the-birds', 'a-bridegroom-for-miss-mole', 'the-mirror-that-made-trouble',
  'the-hang-the-money-up-tree', 'the-goddess-of-green-growing-things', 'the-boy-and-the-spirits-of-things',
  'the-laughing-dumpling', 'how-it-was-settled-who-should-rule-the-world',
  'the-two-foxes-the-mole-and-the-crows', 'the-kind-giver-and-the-grudging-giver',
  'the-man-who-was-changed-into-a-fox', 'the-old-man-of-the-sea',
  'the-horned-owl', 'the-peacock-in-the-sky', 'the-ancient-man', 'the-flower-elves',
  'the-dragon-after-his-winter-sleep', 'the-eagle-and-the-rice-birds',
  'the-rattan-vine-and-the-rose-tree', 'how-an-old-man-lost-his-wen',
  'east-light-and-the-bridge-of-fishes', 'the-sneezing-colossus',
  'the-single-lantern-of-yamato', 'the-travels-of-two-frogs',
  'benkei-and-the-bell', 'smells-and-jingles',
  'the-waterfall-of-yoro-or-the-fountain-of-youth', 'a-wonderful-medicine',
  'little-silvers-dream-of-the-shoji', 'the-good-thunder',
  'the-lemon-tree-and-the-pumelo', 'the-melon-and-the-professor',
  'why-the-sea-is-salt', 'the-fox-as-herdsman', 'the-cat-on-the-dovrefell',
  'princess-on-the-glass-hill', 'how-one-went-out-to-woo', 'gudbrand-on-the-hill-side',
  'not-a-pin-to-choose-between-them', 'the-three-aunts', 'the-cock-the-cuckoo-and-the-black-cock',
  'hans-in-luck', 'jorinda-and-jorindel', 'the-queen-bee', 'the-golden-goose',
  'the-elves-and-the-shoemaker', 'the-three-sillies', 'the-magpies-nest',
  'the-pedlar-of-swaffham', 'johnny-cake', 'the-hedley-kow', 'the-three-wishes',
  'the-stars-in-the-sky', 'the-white-parrot', 'the-carnation-youth',
  'the-enchanted-castle-in-the-sea', 'the-prince-fernando', 'the-frog-and-his-clothes',
  'the-flower-of-beauty', 'the-rabbit', 'the-cock-and-the-mouse',
  'the-clever-peasant', 'the-foundling-prince', 'the-sun-and-how-it-was-made-by-divine-will', 'the-potter',
  'christ-and-the-geese', 'christ-and-folk-songs', 'the-magic-mirror',
  'the-fairies-mint', 'gwrgan-farfdrwchs-fable', 'the-giantesss-apron-full', 'ellens-luck',
];
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'stories.js'), 'utf8'), context);
const stories = context.window.TALEATLAS_STORIES;
const appSource = fs.readFileSync(path.join(root, 'script.js'), 'utf8');

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test('regional first-20 art and approved additions have local art and descriptive alt text', () => {
  for (const [region, quota] of Object.entries(quotas)) {
    const regionStories = stories.filter(story => story.region === region);
    const selected = regionStories.slice(0, quota);
    const expected = regionStories.filter((story, index) => index < quota || approvedAdditionalIllustrations.includes(story.id));
    const illustrated = regionStories.filter(story => fs.existsSync(path.join(root, 'assets', `${story.id}.webp`)));

    assert.equal(selected.length, quota, `${region} has enough stories`);
    assert.deepEqual(illustrated.map(story => story.id), expected.map(story => story.id),
      `${region} must keep its first ${quota} stories plus only approved additions illustrated`);

    for (const story of expected) {
      assert.ok(fs.existsSync(path.join(root, 'assets', `${story.id}.webp`)), `${story.id} is missing its WebP illustration`);
      const key = new RegExp(`(?:['\"])?${escapeRegExp(story.id)}(?:['\"])?\\s*:\\s*\\{\\s*alt:\\s*'([^']+)'`, 's');
      const match = appSource.match(key);
      assert.ok(match && match[1].trim().length >= 40, `${story.id} needs descriptive alt text in script.js`);
    }
  }

  for (const id of approvedAdditionalIllustrations) {
    const story = stories.find(item => item.id === id);
    assert.ok(story, `${id} must exist in stories.js`);
    assert.ok(fs.existsSync(path.join(root, 'assets', `${id}.webp`)), `${id} is missing its WebP illustration`);
    const key = new RegExp(`(?:['\"])?${escapeRegExp(id)}(?:['\"])?\\s*:\\s*\\{\\s*alt:\\s*'([^']+)'`, 's');
    const match = appSource.match(key);
    assert.ok(match && match[1].trim().length >= 40, `${id} needs descriptive alt text in script.js`);
  }
});
