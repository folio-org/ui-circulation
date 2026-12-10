import reminderFeesPolicyValidator from './reminder-fees-policy';
import * as Validation from '../../../constants/Validation/general';

import reminderFeesPolicy from '../../../../test/jest/fixtures/reminderFeesPolicy';
import reminderFeesPolicyWithoutNotice from '../../../../test/jest/fixtures/reminderFeesPolicyWithoutNotice';

describe('reminderFeesPolicyValidator', () => {
  it('should validate reminderFeePolicy correctly', () => {
    const expectedResult = {
      'reminderFeesPolicy.reminderSchedule[0].interval': {
        rules: [Validation.RULES.IS_NOT_EMPTY, Validation.RULES.IS_FLOAT_GREATER_THAN_OR_EQUAL_TO_ZERO],
        shouldValidate: true,
      },
      'reminderFeesPolicy.reminderSchedule[0].reminderFee': {
        rules: [Validation.RULES.IS_NOT_EMPTY, Validation.RULES.IS_FLOAT_GREATER_THAN_OR_EQUAL_TO_ZERO],
        shouldValidate: true,
      },
      'reminderFeesPolicy.reminderSchedule[0].noticeFormat': {
        rules: [Validation.RULES.IS_NOT_EMPTY_SELECT],
        shouldValidate: true,
      },
      'reminderFeesPolicy.reminderSchedule[0].noticeTemplateId': {
        rules: [Validation.RULES.IS_NOT_EMPTY_SELECT],
        shouldValidate: true,
      },
      'reminderFeesPolicy.reminderSchedule[0].blockTemplateId': {
        rules: [Validation.RULES.IS_NOT_EMPTY_SELECT],
        shouldValidate: false,
      },
    };

    const validationObject = reminderFeesPolicyValidator(reminderFeesPolicy);

    expect(validationObject).toEqual(expectedResult);
  });

  it('should not require a notice template when notice method is None', () => {
    const validationObject = reminderFeesPolicyValidator(reminderFeesPolicyWithoutNotice);

    expect(validationObject['reminderFeesPolicy.reminderSchedule[0].noticeTemplateId'].shouldValidate).toBe(false);
    expect(validationObject['reminderFeesPolicy.reminderSchedule[1].noticeTemplateId'].shouldValidate).toBe(true);
  });
});
