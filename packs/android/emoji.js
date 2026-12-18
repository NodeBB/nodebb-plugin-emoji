const path = require('path');
const fromPairs = require('lodash.frompairs');
const emoji = require('emoji-datasource-google/emoji');

// emoji-datasource 15+ renamed its categories ("Smileys & Emotion", "Food & Drink", ...).
// Map the new and the old names to the ones the emoji dialog knows (icons, tab order,
// translations, the hidden skin-tone tab).
const categoryNames = {
  'smileys & emotion': 'people',
  'people & body': 'people',
  'animals & nature': 'nature',
  'food & drink': 'food',
  foods: 'food',
  activities: 'activity',
  'travel & places': 'travel',
  places: 'travel',
  component: 'modifier',
  'skin tones': 'modifier',
};

function defineEmoji(data, callback) {
  const pairs = emoji.filter(e => e.has_img_google).map((e) => {
    const name = e.short_name;
    const aliases = e.short_names.slice(1);
    const ascii = (e.texts || []).map(x => x.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
    const character = e.unified
      .split('-')
      .map(code => String.fromCodePoint(parseInt(code, 16)))
      .join('');
    const category = e.category.toLowerCase();

    return [name, {
      aliases,
      ascii,
      character,
      categories: [categoryNames[category] || category],
      keywords: e.keywords,
      image: e.image,
      sort_order: e.sort_order,
    }];
  });

  const dictionary = fromPairs(pairs);

  data.packs.push({
    name: 'Android',
    id: 'android',
    path: __dirname,
    attribution: 'From <a href="https://github.com/iamcal/emoji-data" target="_blank" rel="noopener">iamcal/emoji-data on Github</a>',
    license: '<a href="https://github.com/googlei18n/noto-emoji/blob/master/LICENSE">Apache License, Version 2.0</a>',
    mode: 'images',
    images: {
      directory: path.join(path.dirname(require.resolve('emoji-datasource-google')), 'img/google/64'),
    },
    dictionary,
  });

  callback(null, data);
}

module.exports.defineEmoji = defineEmoji;
