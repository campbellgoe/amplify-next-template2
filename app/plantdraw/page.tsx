"use client";
import { useState, useEffect, useRef, useCallback } from 'react';
 type PlantType = {
    x: number;
    y: number;
    children?: PlantType[];
  };
   const makePlant = ({ x = 0, y = 0, children = [], ...plant }: PlantType) => {
    return {
      x: x + calcX(),
      y: y + calcY(),
      children,
      ...plant,
    };
  };
 const calcX = () => (Math.random() * 1 - 0.5) * 0.035 * SPEED;
              const calcY = () => ((Math.random() * 1 - 0.05) * 0.01 - 0.025) * SPEED;
  const SPEED = 300
function PlantDrawComponent() {
    const [width, setWidth] = useState(300);
    const [height, setHeight] = useState(150);

    const onResize = useCallback(() => {
      setWidth(window.innerWidth);
      setHeight(window.innerHeight
      );
    }, []);

    useEffect(() => {
      window.addEventListener('resize', onResize);
      onResize()
      return () => {
        window.removeEventListener('resize', onResize);
      };
    }, [onResize]);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const tickVelocity = useRef(1);
    const animationFrameId = useRef(0);
    const Mouse = useRef({
      isDown: false,
      isDragging: false,
      x: 150,
      y: 75,
      offsetX: 0,
      offsetY: 0,
    });

    const plants = useRef<PlantType[]>([
      makePlant({
        x: 150, // Default initial position
        y: 100, // Default initial position
      }),
    ]);

    const handleMouseDown = useCallback((event: MouseEvent) => {
      // console.log('event', event);
      Mouse.current.isDown = true;
    }, []);

    const handleMouseMove = useCallback((event: MouseEvent) => {
      // console.log('event', event);
      Mouse.current.isDragging = Mouse.current.isDown;
    }, []);

    const handleMouseUp = useCallback((event: MouseEvent) => {
      console.log('event', event);
      Mouse.current.isDown = false;
      Mouse.current.isDragging = false;
      plants.current = [
        ...plants.current,
        makePlant({
          x: event.pageX,
          y: event.pageY,
          children: Math.random()>0.4 ? [makePlant({x:event.pageX, y: event.pageY-(0.1*SPEED)})] : []
        }),
      ];
    }, []);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return () => undefined;
      const ctx = canvas.getContext('2d');
      if (!ctx) return () => undefined;

      const update = () => {
        const ps = plants.current;
        plants.current = ps.map(({ x, y, children = [] }) => {
          return {
            x,
            y,
            children: children.reduce((acc: PlantType[], curr: PlantType, index) => {
             
              if (Math.random() > 0.72) {
                return [
                  ...acc,
                  {
                    x: index > 0 ? acc[index-1]?.x || x + calcX() : x + calcX(),
                    y: y + calcY(),
                  },
                ];
              }
              return acc;
            }, Math.random()>0.9 ? [makePlant({x, y})] : []),
          };
        });
      };

      const renderChildren = (children: PlantType[]) => {
        ctx.clearRect(0,0,width,height)
        for (let i = 0; i < children.length; i++) {
          const { x: dx, y: dy, children: childChildren } = children[i];
          ctx.lineTo(dx, dy);
          if (childChildren && childChildren.length) {
            renderChildren(childChildren);
          }
        }
      };

      const renderPlant = ({ x, y, children }: PlantType) => {
        ctx.beginPath();
        ctx.strokeStyle = '#119911';
        ctx.lineWidth = 10
        ctx.moveTo(x, y);
        if (children && children.length) {
          children.forEach((child) => {
            ctx.moveTo(x, y);
          const { x: cx, y: cy } = child
          ctx.lineTo(cx, cy)
      })
    }
        ctx.closePath();
        ctx.stroke();
        console.log("rendered plant at", x, y,)
      };

      const render = () => {
        plants.current.forEach((plant) => {
          renderPlant(plant);
        });
      };

      const loop = () => {
        update();
        render();
        if (tickVelocity.current > 0) animationFrameId.current = requestAnimationFrame(loop);
        if (tickVelocity.current === 0) cancelAnimationFrame(animationFrameId.current);
      };

      animationFrameId.current = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(animationFrameId.current);
      };
    }, [width, height]);

    return (
      <div>
        <h1>Plant Draw</h1>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          // onMouseCancel={handleMouseUp}
        />
      </div>
    );
  }
  
export default function PlantDrawPage() {
  return <PlantDrawComponent/>
}