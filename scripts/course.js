import module1 from '../content/module-1.js';
import module2 from '../content/module-2.js';
import module3 from '../content/module-3.js';

export const modules = [module1, module2, module3];
export const topics = modules.flatMap((module) => module.topics.map((topic) => ({ ...topic, module })));

const aliases = new Map([
  ['module1', 'home'],
  ['module2', 'm2'],
  ['module3', 'm3'],
  ['roadmap', 'home'],
  ['lifecycle', 'foundation'],
  ['abc', 'drivers'],
]);

const modulesById = new Map(modules.map((module) => [module.id, module]));
const topicsById = new Map(topics.map((topic) => [topic.id, topic]));

export function resolveRoute(hash) {
  const key = aliases.get(hash) ?? hash;
  const topic = topicsById.get(key);
  const module = topic?.module ?? modulesById.get(key) ?? modules[0];
  return { module, topic, id: topic?.id ?? module.id };
}

export function routeTitle(id) {
  return (topicsById.get(id) ?? modulesById.get(id))?.title;
}

export function adjacentTopics(module, topic) {
  const index = module.topics.findIndex((entry) => entry.id === topic.id);
  const nextModule = modules[modules.indexOf(module) + 1];
  return {
    previous: module.topics[index - 1]?.id ?? module.id,
    next: module.topics[index + 1]?.id ?? nextModule?.id,
  };
}

export function topicGroups(module) {
  if (!module.topicGroups) return [{ title: '', topics: module.topics }];
  const starts = module.topicGroups.map((group) =>
    module.topics.findIndex((topic) => topic.id === group.from),
  );
  return module.topicGroups.map((group, i) => ({
    title: group.title,
    topics: module.topics.slice(starts[i], starts[i + 1]),
  }));
}
