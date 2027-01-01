// All story content. A choice describes its effect; game.js applies it.
export const CHARACTERS = ["Tobi", "Amara", "Chidi", "Zainab", "Kelechi"];
export const START_ROOMS = { Tobi: "Living Room", Amara: "Kitchen", Chidi: "Upstairs Hallway", Zainab: "Study", Kelechi: "Backyard" };

const c = (id, label, effect = {}) => ({ id, label, ...effect });

const ROUND_1 = {
  Tobi: ["The door clicks shut behind you. You're the one who dared them.",
    [c("mock", "Laugh loudly, mock the dare", { noise: 2 }), c("quiet", "Stay quiet, look around")]],
  Amara: ["Ghosts aren't real. Still, the kitchen smells wrong.",
    [c("drawers", "Search the drawers", { item: "knife" }), c("door", "Try the kitchen door", { open: "kitchen" })]],
  Chidi: ["The upstairs hallway is too dark. You want to leave.",
    [c("call", "Call out for the others", { noise: 3 }), c("hide", "Hide in a room quietly")]],
  Zainab: ["The study is full of paper. Someone lived here carefully.",
    [c("desk", "Search the desk", { takeKey: true }), c("letters", "Read the letters on the wall", { learn: true })]],
  Kelechi: ["You keep watch by the backyard door.",
    [c("lock", "Lock it, to keep everyone safe", { close: "back" }), c("watch", "Leave it unlocked and watch")]],
};

const ROUND_2 = [
  c("study", "Slip into the study and search the desk", { room: "Study", takeKey: true }),
  c("read", "Find the letters and read them", { room: "Study", learn: true }),
  c("kitchen", "Force the kitchen door", { room: "Kitchen", open: "kitchen", noise: 2 }),
  c("stay", "Stay put and listen"),
];

const CHASE = [
  c("run", "Run downstairs, never mind the noise", { room: "Living Room", noise: 2 }),
  c("freeze", "Hold your breath and hide"),
];

const ROUND_3 = [
  c("front", "Run for the front door", { room: "Living Room", exit: "front" }),
  c("back", "Run for the backyard door", { room: "Backyard", exit: "back" }),
  c("kitchenExit", "Run for the kitchen door", { room: "Kitchen", exit: "kitchen" }),
  c("wait", "Hide and wait for dawn"),
];

export function sceneFor(round, player, world) {
  if (round === 1) {
    const [text, choices] = ROUND_1[player.character];
    return { text, choices };
  }
  const hunted = player.room === world.entityRoom;
  if (round === 2) {
    return hunted
      ? { text: "Something is in the next room, and it is coming closer.", choices: CHASE }
      : { text: "The house has changed. Somebody else has been busy.", choices: ROUND_2 };
  }
  const key = world.keyHolder === player.character ? " The key is cold in your hand." : "";
  return { text: `Dawn is close. Only one of you walks out.${key}`, choices: ROUND_3 };
}
