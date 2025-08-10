// export/exportController.js
import { exportUserData } from './exportService.js';

export const handleExport = async (req, res) => {
  try {
    const { format = 'json' } = req.query;
    const { uid } = req.user;

    if (!['json', 'csv'].includes(format)) {
      return res.status(400).json({ error: 'Formato inválido. Usa csv o json.' });
    }

    const { filename, stream, isZip } = await exportUserData(uid, format);

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', isZip ? 'application/zip' : (format === 'csv' ? 'text/csv' : 'application/json'));

    stream.pipe(res);
  } catch (err) {
    console.error('❌ Error en exportación:', err);
    res.status(500).json({ error: 'Error al exportar los datos' });
  }
};
