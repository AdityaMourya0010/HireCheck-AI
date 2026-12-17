import React from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

function Timer({ timeLeft, totalTime }) {
  const percentage = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;

  return (
    <div className="w-14 h-14">
      <CircularProgressbar
        value={percentage}
        text={`${timeLeft}s`}
        styles={buildStyles({
          pathColor: timeLeft < 10 ? '#f43f5e' : '#22d3ee',
          textColor: '#ffffff',
          textSize: '24px',
          trailColor: 'rgba(255,255,255,0.08)',
        })}
      />
    </div>
  );
}

export default Timer;
