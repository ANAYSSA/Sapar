import React from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Shell } from '../ui/shell';
import { colors as c } from '../ui/tokens';
import { Conversation } from './panel';

export function Guide() {
  const { height } = useWindowDimensions();
  return (
    <Shell>
      <View
        style={{
          width: '100%',
          maxWidth: 800,
          alignSelf: 'center',
          height: Math.max(460, Math.min(760, height - 160)),
          borderWidth: 1,
          borderColor: c.border,
          borderRadius: 18,
          overflow: 'hidden',
        }}
      >
        <Conversation />
      </View>
    </Shell>
  );
}
