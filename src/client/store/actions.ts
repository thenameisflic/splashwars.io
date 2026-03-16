export type SET_ROOM = "SET_ROOM";
export const SET_ROOM: SET_ROOM = "SET_ROOM";

export type SetRoomName = {
  type: SET_ROOM;
  roomName: string;
};
