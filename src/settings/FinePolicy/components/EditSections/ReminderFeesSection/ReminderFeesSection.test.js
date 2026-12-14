import { render } from '@folio/jest-config-stripes/testing-library/react';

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
        blockTemplatesLoaded
      />
    );

    expect(getByTestId('editReminderFeesTestId')).toBeInTheDocument();
  });

  it('passes block templates and their loaded state to the reminder fee fields', () => {
    const blockTemplates = [{ id: 'block-template-1', name: 'Block template 1' }];

    render(
      <ReminderFeesSection
        policy={policy}
        noticeTemplates={[]}
        blockTemplates={blockTemplates}
        blockTemplatesLoaded
      />
    );

    expect(ReminderFeesFields).toHaveBeenLastCalledWith(expect.objectContaining({
      blockTemplates,
      blockTemplatesLoaded: true,
    }), {});
  });
});
