let xLocation = canvas.width - 150;

async function getAllNotes() {
    const songFile = "../data/exercises/1235cell.json"
    const request = new Request(songFile);
    const response = await fetch(request);

    const notes = await response.json();
    return notes;
}

// origin should be [x, y]
export function createStaff(ctx, origin, gap, width) {
    const treble = new Image();

    treble.src = new URL('../assets/svg/treble.svg', import.meta.url).href;
    treble.classList.add('staff');
    treble.dataset.status = 'default';

    let [x, y] = origin;
    treble.onload = () => {
        ctx.drawImage(treble, x, y);
    }

    ctx.lineWidth = 5;
    ctx.strokeStyle = 'black';
    ctx.lineCap = 'round';

    let currentY = y;
    for(let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(x, currentY);
        ctx.lineTo(x + width, currentY);

        ctx.stroke()

        currentY += gap;
    }
}

export function drawNote(ctx) {
    const note = new Image();

    // TODO: determine note orientation by line drawn on staff
    const up = true;

    if (up) {
        note.src = new URL('../assets/svg/quarter_up.svg').href;
    } else {
        note.src = new URL('../assets/svg/quarter_down.svg').href;
    }

    note.classList.add('note');
    note.dataset.status = "incorrect";

    note.onload = () => {
        ctx.drawImage(note, 100, 100)
    }
}

createStaff([100, 100], 25, 1000);
drawNote();
