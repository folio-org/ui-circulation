import { render } from '@folio/jest-config-stripes/testing-library/react';

import { RESOURCE_STATUS } from '../../../../../constants';
import ReminderFeesSection from './ReminderFeesSection';
import ReminderFeesFields from './ReminderFeesFields';

jest.mock('./ReminderFeesFields', () => jest.fn(() => null));

describe('ReminderFeesSection', () => {
  const policy = {
    reminderFeesPolicy: {
      reminderSchedule: [],
    },
  };

  afterEach(() => {
    ReminderFeesFields.mockClear();
  });

  it('renders reminder fees section', () => {
    const { getByTestId } = render(
      <ReminderFeesSection
        policy={policy}
        noticeTemplates={[]}
        blockTemplates={[]}
        blockTemplatesStatus={RESOURCE_STATUS.LOADED}
      />
    );

    expect(getByTestId('editReminderFeesTestId')).toBeInTheDocument();
  });

  it('passes block templates and their status to the reminder fee fields', () => {
    const blockTemplates = [{ id: 'block-template-1', name: 'Block template 1' }];

    render(
      <ReminderFeesSection
        policy={policy}
        noticeTemplates={[]}
        blockTemplates={blockTemplates}
        blockTemplatesStatus={RESOURCE_STATUS.FAILED}
      />
    );

    expect(ReminderFeesFields).toHaveBeenLastCalledWith(expect.objectContaining({
      blockTemplates,
      blockTemplatesStatus: RESOURCE_STATUS.FAILED,
    }), {});
  });
});
