import normalize, { isZeroOrBlank } from './normalize';

import reminderFeesPolicyWithoutNotice from '../../../../test/jest/fixtures/reminderFeesPolicyWithoutNotice';

const dataWithValuesForRemove = {
  overdueFine: {
    quantity: '0',
  },
  overdueRecallFine: {
    quantity: {},
  },
};

const dataWithoutValuesForRemove = {
  overdueFine: {
    quantity: 'test',
  },
  overdueRecallFine: {
    quantity: 'test',
  },
};

describe('FinePolicy utils', () => {
  describe('isZeroOrBlank function', () => {
    it('should return false if period is undefined', () => {
      expect(isZeroOrBlank(undefined)).toBe(false);
    });

    it('should return true if period have "quantity" equal "0"', () => {
      expect(isZeroOrBlank({ quantity: '0' })).toBe(true);
    });

    it('should return true if period have empty "quantity"', () => {
      expect(isZeroOrBlank({ quantity: '' })).toBe(true);
    });
  });

  describe('normalize function', () => {
    it('should remove incorrect data', () => {
      const result = normalize(dataWithValuesForRemove);

      expect(result).toEqual({});
    });

    it('should not change incoming data', () => {
      const result = normalize(dataWithoutValuesForRemove);

      expect(result).toEqual(dataWithoutValuesForRemove);
    });

    it('should remove empty notice template of reminders', () => {
      const { reminderSchedule } = normalize({ reminderFeesPolicy: reminderFeesPolicyWithoutNotice }).reminderFeesPolicy;

      expect(reminderSchedule[0]).not.toHaveProperty('noticeTemplateId');
      expect(reminderSchedule[1].noticeTemplateId).toBe('c4f23e08-3b0d-4424-afc3-1e228240a8b0');
    });

    it('should remove notice template of reminders with notice method None', () => {
      const reminderWithTemplate = { ...reminderFeesPolicyWithoutNotice.reminderSchedule[0], noticeTemplateId: 'c4f23e08-3b0d-4424-afc3-1e228240a8b0' };
      const { reminderSchedule } = normalize({ reminderFeesPolicy: { reminderSchedule: [reminderWithTemplate] } }).reminderFeesPolicy;

      expect(reminderSchedule[0]).not.toHaveProperty('noticeTemplateId');
    });

    it('should not change reminders of the incoming policy', () => {
      normalize({ reminderFeesPolicy: reminderFeesPolicyWithoutNotice });

      expect(reminderFeesPolicyWithoutNotice.reminderSchedule[0]).toHaveProperty('noticeTemplateId', '');
    });
  });
});
