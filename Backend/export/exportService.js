// export/exportService.js
import Habit from '../models/habitModel.js';
import Checkin from '../checkins/checkinModel.js';
import Achievement from '../models/achievementModel.js';
import { Parser } from 'json2csv';
import archiver from 'archiver';
import { Readable } from 'stream';

export const exportUserData = async (uid, format) => {
  const habits = await Habit.find({ uid });
  const checkins = await Checkin.find({ user: uid });
  const achievements = await Achievement.find({ user: uid });

  const data = { habits, checkins, achievements };

  let filename = `habitwise_export_${Date.now()}`;
  let stream;
  let isZip = false;

  if (format === 'json') {
    const json = JSON.stringify(data, null, 2);
    stream = Readable.from(json);
    filename += '.json';
  } else if (format === 'csv') {
    const csv = [];
    const parser = new Parser();

    if (habits.length) {
      csv.push('### Hábitos');
      csv.push(parser.parse(habits.map(h => h.toObject())));
    }
    if (checkins.length) {
      csv.push('\n### Check-ins');
      csv.push(parser.parse(checkins.map(c => c.toObject())));
    }
    if (achievements.length) {
      csv.push('\n### Logros');
      csv.push(parser.parse(achievements.map(a => a.toObject())));
    }

    const csvData = csv.join('\n\n');
    const buffer = Buffer.from(csvData);
    filename += '.csv';

    if (buffer.length > 5 * 1024 * 1024) {
      // Comprimir si >5MB
      isZip = true;
      const archive = archiver('zip', { zlib: { level: 9 } });
      archive.append(buffer, { name: 'export.csv' });
      archive.finalize();
      return { filename: filename.replace('.csv', '.zip'), stream: archive, isZip };
    } else {
      stream = Readable.from(csvData);
    }
  }

  return { filename, stream, isZip };
};
