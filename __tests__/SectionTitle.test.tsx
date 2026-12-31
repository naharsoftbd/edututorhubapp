import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

import { SectionTitle } from '../src/teachers/components/UI';

test('section title action invokes its press handler', async () => {
    const onActionPress = jest.fn();
    let tree!: ReactTestRenderer.ReactTestRenderer;

    await ReactTestRenderer.act(() => {
        tree = ReactTestRenderer.create(
            <SectionTitle
                title="Today's schedule"
                action="View routine"
                onActionPress={onActionPress}
            />,
        );
    });

    await ReactTestRenderer.act(() => {
        tree.root.findByProps({ accessibilityLabel: 'View routine' }).props.onPress();
    });

    expect(onActionPress).toHaveBeenCalledTimes(1);
});
