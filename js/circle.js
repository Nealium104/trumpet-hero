export class Circle {
    constructor(ctx, x, y, radius = 50, color = "green") {
      this.ctx = ctx;
      this.x = x;
      this.y = y;
      this.radius = radius;
      this.color = color;
      this.minRadius = radius;
      this.maxRadius = radius + 50;
    }

    draw() {
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = this.color;
        this.ctx.strokeStyle = this.color;
        this.ctx.fill();
        this.ctx.stroke();
    }

    grow() {
        this.color = "blue";
        if (this.radius < this.maxRadius) {
            this.radius += 25;
        }
    }

    shrink() {
        this.color = "green";
        if (this.radius > this.minRadius) {
            this.radius -= 25;
        }
    }

    intersects(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        return (dx * dx + dy * dy) <= (this.radius * this.radius);
    }
}
