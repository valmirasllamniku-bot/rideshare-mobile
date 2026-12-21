/**
 * Kontrollon parakushtet për pranimin e kërkesës.
 * Kontrolli përfundimtar i kapacitetit kryhet prapë në SQL atomik.
 * @param {{ roli: string, status: string, ekipe: number }} input
 * @returns {{ lejohet: boolean, statusHttp: number, arsye: string }}
 */
export function kontrolloPranimin({ roli, status, ekipe }) {
  if (roli !== "admin") {
    return { lejohet: false, statusHttp: 403, arsye: "pa_leje" };
  }

  if (status !== "e_re" && status !== "ne pritje") {
    return { lejohet: false, statusHttp: 409, arsye: "e_trajtuar" };
  }

  if (!Number.isInteger(ekipe) || ekipe < 1) {
    return { lejohet: false, statusHttp: 409, arsye: "pa_ekipe" };
  }

  return { lejohet: true, statusHttp: 200, arsye: "gati" };
}
