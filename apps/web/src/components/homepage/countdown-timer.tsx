import { useEffect, useState } from "react";

interface CountdownTimerProps {
  targetDate: Date | null;
}

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

export function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    if (!targetDate) return;

    const calculateTimeLeft = () => {
      const difference = new Date(targetDate).getTime() - new Date().getTime();

      if (difference > 0) {
        return {
          hours: Math.floor(difference / (1000 * 60 * 60)),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }

      return { hours: 0, minutes: 0, seconds: 0 };
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!targetDate) return null;

  const formatNumber = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className="flex items-center gap-1 text-sm font-medium">
      <div className="flex items-center gap-1">
        <div className="flex items-center justify-center min-w-8 h-7 px-1.5 bg-accent text-accent-foreground rounded font-bold text-sm">
          {formatNumber(timeLeft.hours)}
        </div>
        <span className="text-accent font-bold">:</span>
        <div className="flex items-center justify-center min-w-8 h-7 px-1.5 bg-accent text-accent-foreground rounded font-bold text-sm">
          {formatNumber(timeLeft.minutes)}
        </div>
        <span className="text-accent font-bold">:</span>
        <div className="flex items-center justify-center min-w-8 h-7 px-1.5 bg-accent text-accent-foreground rounded font-bold text-sm">
          {formatNumber(timeLeft.seconds)}
        </div>
      </div>
    </div>
  );
}
