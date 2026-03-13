export default {
  plugins: {
    'postcss-px-to-viewport': {
      viewportWidth: 375,
      viewportUnit: 'vw',
      unitPrecision: 6,
      minPixelValue: 1,
      mediaQuery: true,
      selectorBlackList: ['.ignore']
    }
  }
}
