
import { Shape } from "@/utils/types";
import { CHAT } from "@repo/common/constants";

export function initDraw(
    canvas: HTMLCanvasElement,
    ctx: CanvasRenderingContext2D,
    socket: WebSocket | null,
    existingShapes: Shape[],
    roomId: number
) {
    let startX = 0;
    let startY = 0;
    let clicked = false;

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;

    const getCoordinates = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();

        return {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height),
        };
    };

    const handlePointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return;

        const point = getCoordinates(e);

        startX = point.x;
        startY = point.y;
        clicked = true;

        canvas.setPointerCapture(e.pointerId);
    };

    const handlePointerUp = (e: PointerEvent) => {
        if (!clicked) return;

        clicked = false;

        const point = getCoordinates(e);

        const shape: Shape = {
            type: "rect",
            x: startX,
            y: startY,
            width: point.x - startX,
            height: point.y - startY,
        };

        existingShapes.push(shape);

        clearCanvas(ctx, canvas, existingShapes);

        if (socket?.readyState === WebSocket.OPEN) {
            socket.send(
                JSON.stringify({
                    type: CHAT,
                    roomId,
                    message: shape,
                })
            );
        }
    };

    const handlePointerCancel = () => {
        clicked = false;
        clearCanvas(ctx, canvas, existingShapes);
    };

    const handlePointerMove = (e: PointerEvent) => {
        if (!clicked) return;

        const point = getCoordinates(e);

        clearCanvas(ctx, canvas, existingShapes);

        ctx.strokeRect(
            startX,
            startY,
            point.x - startX,
            point.y - startY
        );
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointercancel", handlePointerCancel);

    return () => {
        canvas.removeEventListener("pointerdown", handlePointerDown);
        canvas.removeEventListener("pointerup", handlePointerUp);
        canvas.removeEventListener("pointermove", handlePointerMove);
        canvas.removeEventListener("pointercancel", handlePointerCancel);

        clicked = false;
    };
}

export function clearCanvas(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    existingShapes: Shape[]
) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    existingShapes.forEach((shape) => {
        if (shape.type === "rect") {
            ctx.strokeRect(
                shape.x,
                shape.y,
                shape.width,
                shape.height
            );
        }
    });
}
