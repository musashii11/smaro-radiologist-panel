import moment from "moment";

function convertDbDateFormat(inputDate: string | Date) {
  const format1 = "YYYY-MM-DD HH:mm:ss";
  const datetime = new Date(inputDate);
  return moment(datetime).format(format1);
}

function stdDateTimeFormat(inputDate: any) {
  const dateFormat = "DD/MM/YYYY";
  const timeFormat = "hh:mm A";
  const datetime = new Date(inputDate);
  return {
    date: moment(datetime).format(dateFormat),
    time: moment(datetime).format(timeFormat),
  };
}

function calculateTurnaroundTime(insertedTime: any, updatedTime: any): string {
  insertedTime = new Date(insertedTime);
  updatedTime = new Date(updatedTime);
  // Calculate the difference in milliseconds
  const differenceInMs = updatedTime.getTime() - insertedTime.getTime();

  // Convert milliseconds to hours, minutes, and seconds
  const hours = Math.floor(differenceInMs / (1000 * 60 * 60));
  const minutes = Math.floor((differenceInMs % (1000 * 60 * 60)) / (1000 * 60));

  // Format the turnaround time as a string
  return `${hours}h ${minutes}m`;
}

export { convertDbDateFormat, stdDateTimeFormat, calculateTurnaroundTime };
