// Board IDs look like: brave-otter-lantern-42 (adjective-animal-object-NN)
// 100 x 100 x 100 x 100 = 100 million possible IDs.

export const ADJECTIVES: readonly string[] = [
  "amber", "azure", "bold", "brave", "breezy", "bright", "brisk", "calm", "cheery", "clever",
  "cosmic", "cozy", "crisp", "curly", "daring", "dusty", "eager", "early", "fancy", "fierce",
  "fluffy", "frosty", "fuzzy", "gentle", "giant", "glossy", "golden", "grand", "grassy", "happy",
  "hardy", "hazy", "hidden", "humble", "icy", "jade", "jolly", "keen", "kind", "lively",
  "lofty", "loyal", "lucky", "lunar", "mellow", "merry", "mighty", "misty", "mossy", "nimble",
  "noble", "olive", "plucky", "plush", "polar", "proud", "quick", "quiet", "rapid", "rocky",
  "rosy", "royal", "rugged", "rusty", "salty", "sandy", "scarlet", "shady", "sharp", "shiny",
  "silent", "silver", "sleepy", "sly", "smoky", "snowy", "solid", "spicy", "starry", "stormy",
  "sturdy", "sunny", "swift", "tall", "tidy", "tiny", "tough", "velvet", "vivid", "warm",
  "wild", "windy", "wise", "witty", "woolly", "young", "zesty", "dapper", "rowdy", "sparkly",
];

export const ANIMALS: readonly string[] = [
  "otter", "badger", "beaver", "bison", "boar", "crane", "crow", "deer", "dingo", "dove",
  "eagle", "elk", "falcon", "ferret", "finch", "fox", "frog", "gecko", "goat", "goose",
  "hare", "hawk", "hedgehog", "heron", "ibis", "jackal", "jay", "koala", "lark", "lemur",
  "lion", "lizard", "llama", "lynx", "magpie", "marten", "mole", "moose", "moth", "mouse",
  "newt", "ocelot", "orca", "osprey", "owl", "panda", "parrot", "pelican", "penguin", "pigeon",
  "puffin", "quail", "rabbit", "raccoon", "raven", "robin", "salmon", "seal", "shark", "sheep",
  "shrew", "skunk", "sloth", "snail", "sparrow", "squid", "stoat", "stork", "swan", "tapir",
  "tiger", "toad", "toucan", "trout", "turtle", "viper", "vole", "walrus", "wasp", "weasel",
  "whale", "wolf", "wombat", "wren", "yak", "zebra", "beetle", "bunny", "camel", "cobra",
  "coyote", "donkey", "gull", "hound", "kitten", "lobster", "mink", "pony", "possum", "hornet",
];

export const OBJECTS: readonly string[] = [
  "anchor", "anvil", "arrow", "axe", "banner", "barrel", "beacon", "bell", "blade", "boat",
  "bonfire", "boot", "bridge", "bucket", "candle", "cannon", "canoe", "castle", "cauldron", "chest",
  "cloak", "compass", "crown", "crystal", "dagger", "drum", "ember", "feather", "flag", "flask",
  "forge", "fountain", "gate", "gem", "goblet", "hammer", "harbor", "helmet", "horn", "hut",
  "jewel", "kettle", "key", "ladder", "lantern", "lever", "lodge", "map", "mill", "mine",
  "mirror", "moon", "oar", "orb", "pickaxe", "pillar", "pouch", "quill", "raft", "rope",
  "rune", "saddle", "sail", "scroll", "shield", "shovel", "sickle", "sled", "sling", "spear",
  "staff", "star", "stone", "sword", "tent", "torch", "totem", "tower", "trail", "tunnel",
  "vault", "wagon", "well", "wheel", "windmill", "acorn", "basket", "cabin", "cart", "chimney",
  "cliff", "comet", "cottage", "dock", "garden", "grove", "island", "meadow", "orchard", "river",
];

const ID_PATTERN = /^[a-z]+-[a-z]+-[a-z]+-\d{2}$/;

// A fair random whole number from 0 to max-1, using the secure random source.
function randomIndex(max: number): number {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  while (true) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % max;
  }
}

export function generateBoardId(): string {
  const adjective = ADJECTIVES[randomIndex(ADJECTIVES.length)];
  const animal = ANIMALS[randomIndex(ANIMALS.length)];
  const object = OBJECTS[randomIndex(OBJECTS.length)];
  const digits = randomIndex(100).toString().padStart(2, "0");
  return `${adjective}-${animal}-${object}-${digits}`;
}

// Cleans up an ID from a URL. Returns null if it isn't a valid board ID.
export function normalizeBoardId(input: string): string | null {
  const id = input.trim().toLowerCase();
  return ID_PATTERN.test(id) ? id : null;
}