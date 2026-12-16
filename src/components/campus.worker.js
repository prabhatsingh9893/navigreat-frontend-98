import { createCampus } from './campusRenderer';

let campus;
self.onmessage = ({ data }) => {
  if (data.canvas) campus = createCampus(data.canvas, data.pixelRatio, data.reduced);
  campus.update(data);
};
