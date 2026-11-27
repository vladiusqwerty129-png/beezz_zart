/**
 * Lead quiz form send + tracking. See scripts/quiz-handover.md.
 * Loaded on quiz.html only (after form-submit.js).
 */
(function () {
  async function filesForUpload(fileList) {
    if (!fileList || !fileList.length) return [];
    return window.beezzFilesToPayload(fileList);
  }

  window.BZQ = {
    async sendLead(payload) {
      if (!window.beezzPostLead) {
        throw new Error('Form is not configured. Please try again.');
      }

      let idea = payload.idea || '';
      let files = [];
      const rawFiles = payload.files || [];

      if (rawFiles.length) {
        try {
          files = await filesForUpload(rawFiles);
        } catch {
          idea = idea + (idea ? '\n\n' : '') + '(photo could not be attached)';
        }
      }

      await window.beezzPostLead({
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        idea,
        source: payload.source || 'quiz',
        files,
      });

      return { ok: true };
    },

    async sendPhotos(payload) {
      if (!window.beezzPostLead) {
        throw new Error('Form is not configured. Please try again.');
      }

      const files = await filesForUpload(payload.files || []);

      await window.beezzPostLead({
        name: payload.name,
        phone: payload.phone,
        email: payload.email,
        source: 'quiz-photo',
        idea: 'Extra photos for the quiz lead above (same person)',
        files,
      });

      return { ok: true };
    },

    trackLead(payload) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'generate_lead',
        form_name: 'quiz',
        lead_email: payload.email || '',
        lead_phone: payload.phone || '',
      });
      if (window.fbq) {
        window.fbq('track', 'Lead', { content_name: 'Lead quiz' });
      }
    },
  };
})();