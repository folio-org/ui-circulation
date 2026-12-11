import {
  isEmpty,
  isUndefined,
  cloneDeep,
} from 'lodash';

import { noticeMethodMap } from '../../../constants';

export const isZeroOrBlank = (period) => {
  const isZero = !isUndefined(period) && Number(period.quantity) === 0;
  const isBlank = !isUndefined(period) && isEmpty(period.quantity);

  return isZero || isBlank;
};

export default (policy) => {
  const finePolicy = cloneDeep(policy);

  if (isZeroOrBlank(finePolicy.overdueFine)) {
    delete finePolicy.overdueFine;
  }

  if (isZeroOrBlank(finePolicy.overdueRecallFine)) {
    delete finePolicy.overdueRecallFine;
  }

  // A reminder with notice method None sends no notice, so its template is removed, as is an empty template
  finePolicy.reminderFeesPolicy?.reminderSchedule?.forEach(reminder => {
    if (reminder.noticeFormat === noticeMethodMap.NONE || isEmpty(reminder.noticeTemplateId)) {
      delete reminder.noticeTemplateId;
    }
  });

  return finePolicy;
};
