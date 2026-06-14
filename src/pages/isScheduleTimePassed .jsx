export function isScheduleTimePassed(schedule) {
    // Check if schedule is provided and has valid values
    if (!schedule || !schedule.length || !schedule[0].startTime || !schedule[0].endTime) {
      return false;
    }
  
    // Extract start and end time from the schedule
    const { startTime, endTime } = schedule[0];
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
  
    // Get the current time
    const currentDate = new Date();
    const currentHour = currentDate.getHours();
    const currentMinute = currentDate.getMinutes();
  
    // Compare the current time with the schedule
    if (currentHour > endHour || (currentHour === endHour && currentMinute > endMinute)) {
      // If the current time is after the end time of the schedule
      return true;
    } else if (currentHour < startHour || (currentHour === startHour && currentMinute < startMinute)) {
      // If the current time is before the start time of the schedule
      return true;
    }
  
    // Otherwise, the schedule time has not passed
    return false;
  }
  