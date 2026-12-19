import type {
  AuditoriumConfig,
  SeatCategory,
  SeatGeometryData,
  SeatRuntimeState,
  Screening,
} from "@/types/cinema";

const SEATED_EYE_HEIGHT_METERS = 1.08;
const SEATED_EYE_FORWARD_OFFSET = -0.04;

/**
 * Computes world-space X coordinate for a seat column, accounting for symmetrical aisles.
 */
export function computeSeatX(
  colIndex: number,
  seatCount: number,
  seatSpacing: number,
  aisleWidth: number,
  aisleAfterColumns: number[],
): number {
  const totalAisles = aisleAfterColumns.length;
  const totalWidth =
    (seatCount - 1) * seatSpacing + totalAisles * aisleWidth;
  const aislesBefore = aisleAfterColumns.filter((col) => col < colIndex).length;
  return -totalWidth / 2 + colIndex * seatSpacing + aislesBefore * aisleWidth;
}

/**
 * Generates deterministic 3D coordinates and optical viewing metrics
 * directly from the physical auditorium geometry.
 */
export function buildAuditoriumSeats(
  config: AuditoriumConfig,
): SeatGeometryData[] {
  const seats: SeatGeometryData[] = [];

  for (const rowCfg of config.rows) {
    const rowZ = config.firstRowZ + rowCfg.rowIndex * config.rowPitch;
    const rowY = rowCfg.rowIndex * config.stepHeight;

    for (let col = 0; col < rowCfg.seatCount; col++) {
      const seatNumber = col + 1;
      const paddedNumber = seatNumber.toString().padStart(2, "0");
      const id = `${rowCfg.rowLabel}-${paddedNumber}`;

      const x = computeSeatX(
        col,
        rowCfg.seatCount,
        config.seatSpacing,
        config.aisleWidth,
        config.aisleAfterColumns,
      );

      const eyeX = x;
      const eyeY = rowY + SEATED_EYE_HEIGHT_METERS;
      const eyeZ = rowZ + SEATED_EYE_FORWARD_OFFSET;

      const dx = 0 - eyeX;
      const dy = config.screenCenterY - eyeY;
      const dz = config.screenZ - eyeZ;
      const horizontalDist = Math.abs(dz);

      const screenDistanceMeters = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const horizontalAngleDeg =
        (Math.atan2(Math.abs(dx), horizontalDist) * 180) / Math.PI;
      const verticalAngleDeg =
        (Math.atan2(dy, horizontalDist) * 180) / Math.PI;

      const halfScreen = config.screenWidth / 2;
      const leftAngle = Math.atan2(-halfScreen - eyeX, horizontalDist);
      const rightAngle = Math.atan2(halfScreen - eyeX, horizontalDist);
      const screenFovDeg = ((rightAngle - leftAngle) * 180) / Math.PI;

      const sightlineNote = deriveSightlineNote(
        rowCfg.rowIndex,
        config.rows.length,
        horizontalAngleDeg,
        verticalAngleDeg,
        rowCfg.category,
      );

      seats.push({
        id,
        row: rowCfg.rowLabel,
        rowIndex: rowCfg.rowIndex,
        number: seatNumber,
        colIndex: col,
        category: rowCfg.category,
        position: [
          Number(x.toFixed(3)),
          Number(rowY.toFixed(3)),
          Number(rowZ.toFixed(3)),
        ],
        eyePosition: [
          Number(eyeX.toFixed(3)),
          Number(eyeY.toFixed(3)),
          Number(eyeZ.toFixed(3)),
        ],
        screenDistanceMeters: Number(screenDistanceMeters.toFixed(1)),
        horizontalAngleDeg: Number(horizontalAngleDeg.toFixed(1)),
        verticalAngleDeg: Number(verticalAngleDeg.toFixed(1)),
        screenFovDeg: Number(screenFovDeg.toFixed(1)),
        sightlineNote,
        priceMultiplier: rowCfg.priceMultiplier,
      });
    }
  }

  return seats;
}

function deriveSightlineNote(
  rowIndex: number,
  totalRows: number,
  horizontalAngleDeg: number,
  verticalAngleDeg: number,
  category: SeatCategory,
): string {
  const isCentered = horizontalAngleDeg <= 8;
  const isEdge = horizontalAngleDeg >= 18;

  if (rowIndex <= 1) {
    return isEdge
      ? "Front wing · wide lateral angle"
      : "Front tier · close screen immersion";
  }

  if (category === "vip") {
    return isCentered
      ? "VIP lounge tier · centered panoramic axis"
      : "VIP lounge tier · elevated angled sightline";
  }

  if (rowIndex >= 3 && rowIndex <= totalRows - 3 && isCentered) {
    return "Reference sweet spot · balanced acoustic & optical axis";
  }

  if (verticalAngleDeg <= 7 && isCentered) {
    return "Eye-level center axis · minimal neck tilt";
  }

  return isEdge
    ? "Side wing · subtle horizontal viewing angle"
    : "Mid-tier · clear unobstructed stadium sightline";
}

export function resolveSeatsForScreening(
  geometrySeats: SeatGeometryData[],
  screening: Screening,
): SeatRuntimeState[] {
  const occupiedSet = new Set(screening.occupiedSeatIds);
  const unavailableSet = new Set(screening.unavailableSeatIds);

  return geometrySeats.map((seat) => {
    let status: SeatRuntimeState["status"] = "available";
    if (unavailableSet.has(seat.id)) {
      status = "unavailable";
    } else if (occupiedSet.has(seat.id)) {
      status = "occupied";
    }

    const price = Math.round(screening.basePrice * seat.priceMultiplier);

    return {
      ...seat,
      status,
      price,
    };
  });
}

export function getCategoryLabel(category: SeatCategory): string {
  switch (category) {
    case "vip":
      return "VIP Recliner";
    case "premium":
      return "Prime Center";
    case "standard":
    default:
      return "Standard";
  }
}
