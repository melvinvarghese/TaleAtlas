// Groups the many theme labels in stories.js into a short, consistent set.
// stories.js itself is not edited. Loaded after stories.js and before script.js.
(() => {
  const stories = window.TALEATLAS_STORIES || [];

  const groups = {
    'Kindness': ['Kindness', 'Kindness and Caution'],
    'Wisdom': ['Wisdom', 'Listening', 'Think before you speak', 'Knowing Your Strengths'],
    'Courage': ['Courage', 'Courage and kindness'],
    'Honesty': ['Honesty', 'Honesty and friendship', 'Honesty and kindness', 'Trust', 'Trust and honesty', 'Keeping Promises', 'Promises'],
    'Friendship': ['Friendship'],
    'Perseverance': ['Perseverance', 'Helping Yourself'],
    'Gratitude': ['Gratitude', 'Kindness and gratitude', 'Kindness and Gratitude'],
    'Good Judgment': ['Good Judgment'],
    'Cleverness': ['Cleverness', 'Quick thinking', 'Problem-solving'],
    'Contentment': ['Contentment', 'Being Content', 'Self-Acceptance', 'What We Need'],
    'Family & Love': ['Family', 'Family and remembrance', 'Family and kindness', 'Love', 'Love and care'],
    'Generosity & Sharing': ['Sharing', 'Generosity'],
    'Fairness': ['Fairness'],
    'Community & Teamwork': ['Community', 'Working Together', 'Conflict', 'Leadership', 'Kindness and teamwork'],
    'Care & Caution': ['Carefulness', 'Caution', 'Staying Safe', 'Being prepared', 'Think Before You Leap'],
    'Nature & Wonder': ['Respect for nature', 'Wonder', 'Surprises']
  };

  const lookup = new Map();
  Object.entries(groups).forEach(([name, labels]) => {
    labels.forEach((label) => lookup.set(label.toLowerCase(), name));
  });

  stories.forEach((story) => {
    const key = String(story.theme || '').trim().toLowerCase();
    if (lookup.has(key)) story.theme = lookup.get(key);
  });
})();
