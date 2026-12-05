export default class GameScene extends Phaser.Scene {
  constructor() {
    super("GameScene");
  }

  create() {
    this.cameras.main.setBackgroundColor("#f4ead8");

    this.add
      .text(480, 150, "BÍ CẢNH MVP", {
        fontFamily: 'Georgia, "Times New Roman", serif',
        fontSize: "42px",
        color: "#3d3126",
        fontStyle: "bold",
        align: "center",
      })
      .setOrigin(0.5);

    this.add
      .text(
        480,
        225,
        "Nội dung chi tiết sẽ được thêm sau khi bản chạy thử ổn định.",
        {
          fontFamily: "Georgia, serif",
          fontSize: "20px",
          color: "#5d4f3f",
          align: "center",
          wordWrap: { width: 700 },
        },
      )
      .setOrigin(0.5);

    const buttonX = 480;
    const buttonY = 360;
    const buttonWidth = 240;
    const buttonHeight = 60;

    const button = this.add
      .rectangle(buttonX, buttonY, buttonWidth, buttonHeight, 0x6f5b46)
      .setInteractive({ useHandCursor: true });

    this.add
      .text(buttonX, buttonY, "Về Chính", {
        fontFamily: "Georgia, serif",
        fontSize: "22px",
        color: "#f7efe2",
        align: "center",
      })
      .setOrigin(0.5);

    button.on("pointerdown", () => this.scene.start("MainMenuScene"));

    this.add
      .text(
        480,
        470,
        "Đây là điểm khởi đầu cho hệ thống tu vi, bí cảnh và công pháp.",
        {
          fontFamily: "Georgia, serif",
          fontSize: "16px",
          color: "#6f5f4d",
          align: "center",
          wordWrap: { width: 720 },
        },
      )
      .setOrigin(0.5);
  }
}