import { Fragment } from 'react';
import { render } from '@folio/jest-config-stripes/testing-library/react';

import { FieldArray } from 'react-final-form-arrays';
import { Field } from 'react-final-form';
import { Label } from '@folio/stripes/components';

import ReminderFeesFields from './ReminderFeesFields';

import reminderFeesPolicyWithoutNotice from '../../../../../../test/jest/fixtures/reminderFeesPolicyWithoutNotice';

const { reminderSchedule } = reminderFeesPolicyWithoutNotice;
const NONE_INDEX = 0;
const EMAIL_INDEX = 1;

const getFieldProps = (index, property) => Field.mock.calls
  .filter(([props]) => props?.name === `reminderFeesPolicy.reminderSchedule[${index}].${property}`)
  .at(-1)[0];

const isNoticeTemplateHeaderRequired = () => Label.mock.calls
  .filter(([props]) => props?.children === 'ui-circulation.settings.finePolicy.reminderFees.noticeTemplate')
  .at(-1)[0].required;

describe('ReminderFeesFields', () => {
  const change = jest.fn();

  const renderReminders = (reminders = reminderSchedule) => {
    const fields = { value: reminders };

    const { headLabels, renderField } = FieldArray.mock.lastCall[0];

    render(
      <>
        {headLabels}
        {reminders.map((_, index) => (
          <Fragment key={index}>
            {renderField(`reminderFeesPolicy.reminderSchedule[${index}]`, index, fields)}
          </Fragment>
        ))}
      </>
    );
  };

  afterEach(() => {
    FieldArray.mockClear();
    Field.mockClear();
    Label.mockClear();
    change.mockClear();
  });

  beforeEach(() => {
    render(<ReminderFeesFields change={change} />);
  });

  it('should execute "FieldArray" with passed props', () => {
    const expectedProps = {
      name: 'reminderFeesPolicy.reminderSchedule'
    };

    expect(FieldArray).toHaveBeenLastCalledWith(expect.objectContaining(expectedProps), {});
  });

  it('should offer "Send no notice" as notice method', () => {
    renderReminders();

    expect(getFieldProps(NONE_INDEX, 'noticeFormat').dataOptions).toContainEqual({
      label: 'ui-circulation.settings.finePolicy.reminderFees.noticeMethods.sendNoNotice',
      value: 'None',
    });
  });

  it('should disable notice template when notice method is None', () => {
    renderReminders();

    expect(getFieldProps(NONE_INDEX, 'noticeTemplateId').disabled).toBe(true);
  });

  it('should enable notice template when notice method is Email', () => {
    renderReminders();

    expect(getFieldProps(EMAIL_INDEX, 'noticeTemplateId').disabled).toBe(false);
  });

  it('should reset notice template when notice method changes to None', () => {
    renderReminders();

    getFieldProps(EMAIL_INDEX, 'noticeFormat').onChange({ target: { value: 'None' } });

    expect(change).toHaveBeenCalledWith(`reminderFeesPolicy.reminderSchedule[${EMAIL_INDEX}].noticeFormat`, 'None');
    expect(change).toHaveBeenCalledWith(`reminderFeesPolicy.reminderSchedule[${EMAIL_INDEX}].noticeTemplateId`, '');
  });

  it('should keep notice template when notice method changes to Print', () => {
    renderReminders();

    getFieldProps(EMAIL_INDEX, 'noticeFormat').onChange({ target: { value: 'Print' } });

    expect(change).toHaveBeenCalledWith(`reminderFeesPolicy.reminderSchedule[${EMAIL_INDEX}].noticeFormat`, 'Print');
    expect(change).not.toHaveBeenCalledWith(`reminderFeesPolicy.reminderSchedule[${EMAIL_INDEX}].noticeTemplateId`, '');
  });

  it('should show "No template" in notice template when notice method is None', () => {
    renderReminders();

    expect(getFieldProps(NONE_INDEX, 'noticeTemplateId').dataOptions[0]).toEqual({
      label: 'ui-circulation.settings.finePolicy.reminderFees.noTemplate',
      value: '',
    });
  });

  it('should show "Select notice template" in notice template when notice method is Email', () => {
    renderReminders();

    expect(getFieldProps(EMAIL_INDEX, 'noticeTemplateId').dataOptions[0]).toEqual({
      label: 'ui-circulation.settings.finePolicy.reminderFees.selectNoticeTemplate',
      value: '',
    });
  });

  it('should mark notice template as required even when no reminder sends a notice', () => {
    renderReminders([reminderSchedule[NONE_INDEX]]);

    expect(isNoticeTemplateHeaderRequired()).toBe(true);
  });
});
