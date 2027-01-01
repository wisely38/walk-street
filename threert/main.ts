import { defineGame, installNodeHost, type FrameContext } from "@threert/gameplay";
import {
  BoxGeometry,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  type Scene as ThreeScene,
} from "@threert/scene";

type FullGame = typeof import("../scene/walk-street.game.ts").default;

let roomId = "walk-golden";
let seed = 0;
let loadingFullGame = false;
let fullGame: FullGame | undefined;
let fullFrame: FullGame["frame"] | undefined;

function replaceScene(target: ThreeScene, source: ThreeScene) {
  target.remove(...target.children);
  target.add(...source.children);
  target.background = source.background;
  target.environment = source.environment;
  target.fog = source.fog;
}

const game = defineGame<Record<string, never>>({
  state: {},
  handlers: {},
  keys: {},
  setup(ctx) {
    roomId = ctx.roomId || roomId;
    seed = ctx.seed;

    const scene = new Scene();
    const camera = new PerspectiveCamera(55, 16 / 9, 0.05, 100);
    camera.position.set(0, 1.6, 6);
    camera.lookAt(0, 1.2, 0);
    scene.add(camera);

    scene.add(new DirectionalLight(0xffffff, 2));

    const ground = new Mesh(
      new BoxGeometry(20, 0.2, 20),
      new MeshStandardMaterial({ color: 0x334455, roughness: 0.9 }),
    );
    ground.position.y = -0.2;
    scene.add(ground);

    const marker = new Mesh(
      new BoxGeometry(1, 1, 1),
      new MeshStandardMaterial({ color: 0x88aacc, roughness: 0.7 }),
    );
    marker.position.set(0, 0.5, 0);
    scene.add(marker);

    return {
      scene,
      camera,
      options: {
        name: "walk-street-loading",
        width: 960,
        height: 540,
      },
    };
  },
  frame(f: FrameContext<Record<string, never>>) {
    if (!loadingFullGame && !fullGame) {
      loadingFullGame = true;
      void import("../scene/walk-street.game.ts")
        .then(({ default: loaded }) => {
          fullGame = loaded;
          const result = loaded.setup({ roomId, seed, random: Math.random });
          fullFrame = loaded.frame;
          replaceScene(f.scene, result.scene);
        })
        .catch((error) => {
          loadingFullGame = false;
          console.error("Walk Street full scene failed to load", error);
        });
      return;
    }

    if (fullFrame) fullFrame(f);
  },
});

installNodeHost(game);
