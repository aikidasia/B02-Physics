import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('valley_backdrop', 'assets/backgrounds/valley_backdrop.png');
    this.load.image('turbine_rotor', 'assets/sprites/turbine_rotor.png');
    this.load.image('copper_coil', 'assets/sprites/copper_coil.png');
    this.load.image('transformer_unit', 'assets/sprites/transformer_unit.png');
    this.load.image('transmission_tower', 'assets/sprites/transmission_tower.png');
    this.load.image('floating_log', 'assets/sprites/floating_log.png');
    this.load.image('town_village', 'assets/sprites/town_village.png');
  }

  create(): void {
    const startGrid = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('GridScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(startGrid, startGrid);
    } else {
      startGrid();
    }
  }
}
